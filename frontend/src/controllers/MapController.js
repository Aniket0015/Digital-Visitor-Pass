import { useState, useEffect, useMemo, useCallback } from "react";
import {
  fetchCampusBuildings,
  fetchCampusRoads,
  fetchShortestRoute,
} from "../services/mapService";

const getFeatureCenter = (feature) => {
  const geom = feature?.geometry;
  if (!geom) return null;

  if (geom.type === "Point") {
    const [lng, lat] = geom.coordinates;
    return { lat, lng };
  }

  if (geom.type === "Polygon" && geom.coordinates?.[0]?.length) {
    const ring = geom.coordinates[0];
    let sumLat = 0;
    let sumLng = 0;
    ring.forEach(([lng, lat]) => {
      sumLat += lat;
      sumLng += lng;
    });
    return { lat: sumLat / ring.length, lng: sumLng / ring.length };
  }

  return null;
};

function useMapController() {
  const [loading, setLoading] = useState(true);
  const [routeLoading, setRouteLoading] = useState(false);
  const [error, setError] = useState(null);

  const [buildings, setBuildings] = useState(null);
  const [roads, setRoads] = useState(null);
  const [route, setRoute] = useState(null);

 
  const [userLocation, setUserLocation] = useState(null);
  const [gpsStatus, setGpsStatus] = useState("locating"); // locating | ready | error

  
  const [startId, setStartId] = useState("CURRENT_LOCATION");
  const [endId, setEndId] = useState("");

  
  useEffect(() => {
    async function loadMapData() {
      try {
        setLoading(true);
        setError(null);
        const [buildingsData, roadsData] = await Promise.all([
          fetchCampusBuildings(),
          fetchCampusRoads(),
        ]);
        setBuildings(buildingsData);
        setRoads(roadsData);
      } catch (err) {
        setError(err.message || "Failed to load campus map data");
      } finally {
        setLoading(false);
      }
    }
    loadMapData();
  }, []);

 
  const refreshUserLocation = useCallback(() => {
    if (!("geolocation" in navigator)) {
      setGpsStatus("error");
      setError("Geolocation is not supported by your browser.");
      return;
    }

    setGpsStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setGpsStatus("ready");
        setStartId("CURRENT_LOCATION");
        setError(null);
      },
      (geoErr) => {
        setGpsStatus("error");
        setError(`GPS unavailable (${geoErr.message}). Select a gate/building or click the map.`);
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 }
    );
  }, []);

  useEffect(() => {
    refreshUserLocation();
  }, [refreshUserLocation]);

  // Selectable buildings & landmarks
  const locations = useMemo(() => {
    if (!buildings?.features) return [];
    return buildings.features
      .map((feature, index) => {
        const center = getFeatureCenter(feature);
        if (!center) return null;
        const id = String(feature.properties?.fid ?? feature.id ?? index);
        const name =
          feature.properties?.name ||
          feature.properties?.Name ||
          `Location ${index + 1}`;
        return {
          id,
          name,
          category: feature.properties?.category || "Building",
          lat: center.lat,
          lng: center.lng,
        };
      })
      .filter(Boolean);
  }, [buildings]);

  const calculateRoute = useCallback(
    async (fromId, toId) => {
      if (!fromId || !toId || fromId === toId) {
        setRoute(null);
        return;
      }

      let startCoords = null;
      if (fromId === "CURRENT_LOCATION") {
        if (!userLocation) return;
        startCoords = userLocation;
      } else {
        const startLoc = locations.find((l) => l.id === fromId);
        if (startLoc) startCoords = { lat: startLoc.lat, lng: startLoc.lng };
      }

      const endLoc = locations.find((l) => l.id === toId);
      if (!startCoords || !endLoc) return;

      try {
        setRouteLoading(true);
        setError(null);
        const routeGeoJson = await fetchShortestRoute(
          startCoords.lat,
          startCoords.lng,
          endLoc.lat,
          endLoc.lng
        );
        setRoute(routeGeoJson);
      } catch (err) {
        setRoute(null);
        setError(err.message || "Could not calculate route");
      } finally {
        setRouteLoading(false);
      }
    },
    [locations, userLocation]
  );

  useEffect(() => {
    calculateRoute(startId, endId);
  }, [startId, endId, calculateRoute]);

  const clearRoute = () => {
    setEndId("");
    setRoute(null);
    setError(null);
  };

  return {
    buildings,
    roads,
    route,
    locations,
    userLocation,
    setUserLocation,
    gpsStatus,
    refreshUserLocation,
    startId,
    setStartId,
    endId,
    setEndId,
    clearRoute,
    loading,
    routeLoading,
    error,
  };
}

export default useMapController;