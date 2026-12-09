import { useEffect } from "react";
import {
  MapContainer,
  GeoJSON,
  CircleMarker,
  Popup,
  ZoomControl,
  useMap,
  useMapEvents,
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./CampusMap.css";
import useMapController from "../../controllers/MapController";

const roadOutlineStyle = {
  color: "#cbd5e1",
  weight: 10,
  lineCap: "round",
  lineJoin: "round",
};

const roadInnerStyle = {
  color: "#ffffff",
  weight: 6,
  lineCap: "round",
  lineJoin: "round",
};

const buildingStyle = {
  fillColor: "#dbeafe",
  fillOpacity: 1,
  color: "#2563eb",
  weight: 2,
};

const dijkstraRouteStyle = {
  color: "#16a34a",
  weight: 6,
  opacity: 0.95,
  dashArray: "10, 8",
  lineCap: "round",
  lineJoin: "round",
};

const createPinIcon = (label = "•") =>
  L.divIcon({
    className: "",
    html: `<div class="campus-pin">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });

const FitCustomMap = ({ roads, buildings }) => {
  const map = useMap();

  useEffect(() => {
    if (!roads && !buildings) return;
    const layers = [];
    if (roads) layers.push(L.geoJSON(roads));
    if (buildings) layers.push(L.geoJSON(buildings));

    const group = L.featureGroup(layers);
    const bounds = group.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [60, 60] });
    }
  }, [map, roads, buildings]);

  return null;
};

const MapClickSimulator = ({ onSimulateLocation }) => {
  useMapEvents({
    click(e) {
      if (e.originalEvent.shiftKey) {
        onSimulateLocation({ lat: e.latlng.lat, lng: e.latlng.lng });
      }
    },
  });
  return null;
};

const CampusMap = () => {
  const {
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
  } = useMapController();

  const handleSwapLocations = () => {
    if (!endId) return;
    const prevStart = startId;
    setStartId(endId);
    setEndId(prevStart === "CURRENT_LOCATION" ? "" : prevStart);
  };

  const getBuildingStyle = (feature) => {
    const id = String(feature.properties?.fid ?? feature.id ?? "");
    if (id === endId) {
      return {
        fillColor: "#bbf7d0",
        fillOpacity: 1,
        color: "#16a34a",
        weight: 3,
      };
    }
    if (id === startId) {
      return {
        fillColor: "#bfdbfe",
        fillOpacity: 1,
        color: "#1d4ed8",
        weight: 3,
      };
    }
    return buildingStyle;
  };

  const onEachBuilding = (feature, layer) => {
    const id = String(feature.properties?.fid ?? feature.id ?? "");
    const name =
      feature.properties?.name ||
      feature.properties?.Name ||
      "Campus Location";

    layer.bindPopup(`<div class="campus-popup"><strong>${name}</strong></div>`);

    layer.bindTooltip(name, {
      permanent: true,
      direction: "center",
      className: "campus-building-label",
    });

    layer.on({
      mouseover: (e) => {
        if (e.target.setStyle) {
          e.target.setStyle({
            fillColor: "#93c5fd",
            weight: 3,
          });
        }
      },
      mouseout: (e) => {
        if (e.target.setStyle) {
          e.target.setStyle(getBuildingStyle(feature));
        }
      },
      click: () => {
        if (id && id !== startId) {
          setEndId(id);
        }
      },
    });
  };

  if (loading) {
    return <div className="campus-map-wrapper">Loading campus map...</div>;
  }

  return (
    <div className="campus-map-wrapper">
      <div className="nav-card">
        <div className="nav-card-header">
          <span className="nav-card-title">Campus Directions</span>
          <button
            type="button"
            className="gps-chip-btn"
            onClick={refreshUserLocation}
            title="Refresh live GPS coordinates"
          >
            <span className={`gps-dot ${userLocation ? "active" : ""}`}></span>
            {gpsStatus === "locating" ? "Locating..." : "Use My GPS"}
          </button>
        </div>

        <div className="nav-inputs-row">
          <div className="route-track" aria-hidden="true">
            <span className="track-origin"></span>
            <span className="track-line"></span>
            <span className="track-dest"></span>
          </div>

          <div className="route-selects">
            <select
              className="route-select"
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              aria-label="Starting point"
            >
              <option value="CURRENT_LOCATION">
                {userLocation
                  ? "My Current Location (GPS)"
                  : gpsStatus === "locating"
                  ? "Locating GPS..."
                  : "My Current Location (No GPS)"}
              </option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>

            <select
              className="route-select"
              value={endId}
              onChange={(e) => setEndId(e.target.value)}
              aria-label="Destination building"
            >
              <option value="">Choose destination or click building...</option>
              {locations.map((loc) => (
                <option key={loc.id} value={loc.id}>
                  {loc.name}
                </option>
              ))}
            </select>
          </div>

          <div className="route-side-actions">
            <button
              type="button"
              className="icon-action-btn"
              onClick={handleSwapLocations}
              disabled={!endId}
              title="Swap start and destination"
            >
              ⇅
            </button>
            {endId && (
              <button
                type="button"
                className="icon-action-btn clear-btn"
                onClick={clearRoute}
                title="Clear route"
              >
                ✕
              </button>
            )}
          </div>
        </div>

        {routeLoading && (
          <div className="nav-status-loading">Calculating shortest path...</div>
        )}

        {route?.properties && !routeLoading && (
          <div className="nav-result-bar">
            <div className="nav-metrics">
              <span className="metric-badge time">
                ~{route.properties.estimatedWalkMinutes} min walk
              </span>
              <span className="metric-badge dist">
                {route.properties.distanceMeters} m
              </span>
            </div>
            <span className="algo-tag">Dijkstra Shortest Path</span>
          </div>
        )}

        {error && <div className="nav-error-msg">{error}</div>}
      </div>

      <MapContainer
        center={[30.516, 76.66]}
        zoom={14}
        minZoom={10}
        maxZoom={24}
        zoomControl={false}
        className="campus-map-container"
        attributionControl={false}
      >
        <ZoomControl position="bottomleft" />
        <FitCustomMap roads={roads} buildings={buildings} />
        <MapClickSimulator
          onSimulateLocation={(coords) => {
            setUserLocation(coords);
            setStartId("CURRENT_LOCATION");
          }}
        />

        {roads && <GeoJSON data={roads} style={roadOutlineStyle} />}
        {roads && <GeoJSON data={roads} style={roadInnerStyle} />}

        {buildings && (
          <GeoJSON
            key={`buildings-${startId}-${endId}`}
            data={buildings}
            style={getBuildingStyle}
            pointToLayer={(feature, latlng) =>
              L.marker(latlng, {
                icon: createPinIcon(feature.properties?.code || "•"),
              })
            }
            onEachFeature={onEachBuilding}
          />
        )}

        {userLocation && (
          <CircleMarker
            center={[userLocation.lat, userLocation.lng]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              weight: 3,
              fillColor: "#2563eb",
              fillOpacity: 1,
            }}
          >
            <Popup>You are here</Popup>
          </CircleMarker>
        )}

        {route && (
          <GeoJSON
            key={`${startId}-${endId}-${userLocation?.lat}-${userLocation?.lng}`}
            data={route}
            style={dijkstraRouteStyle}
          />
        )}
      </MapContainer>

      {/* Legend Overlay */}
      <div className="campus-legend">
        <div className="legend-item">
          <span className="legend-user-dot"></span> Your Location
        </div>
        <div className="legend-item">
          <span className="legend-road"></span> Campus Roads
        </div>
        <div className="legend-item">
          <span className="legend-building"></span> Buildings
        </div>
        <div className="legend-item">
          <span className="legend-route-line"></span> Shortest Route
        </div>
      </div>
    </div>
  );
};

export default CampusMap;