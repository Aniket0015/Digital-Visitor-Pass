import { useEffect } from "react";
import { MapContainer, GeoJSON, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import "./CampusMap.css";

import buildingsRaw from "../../geojson/campus_buildings.geojson?raw";
import roadsRaw from "../../geojson/campus_roads.geojson?raw";

const buildingsData = JSON.parse(buildingsRaw);
const roadsData = JSON.parse(roadsRaw);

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

const createPinIcon = (label = "•") =>
  L.divIcon({
    className: "",
    html: `<div class="campus-pin">${label}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15],
  });

// Automatically centers and zooms to fit all your QGIS roads and buildings
const FitCustomMap = ({ roads, buildings }) => {
  const map = useMap();

  useEffect(() => {
    const group = L.featureGroup([L.geoJSON(roads), L.geoJSON(buildings)]);
    const bounds = group.getBounds();
    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50] });
    }
  }, [map, roads, buildings]);

  return null;
};

const CampusMap = () => {
  const onEachBuilding = (feature, layer) => {
    const name =
      feature.properties?.name ||
      feature.properties?.Name ||
      "Campus Location";

    layer.bindPopup(`<div class="campus-popup"><strong>${name}</strong></div>`);

    // Show clean hover tooltip with building/pin name
    layer.bindTooltip(name, {
      direction: "top",
      offset: [0, -10],
      className: "campus-tooltip",
    });

    // Hover highlight for polygon buildings
    if (layer.setStyle) {
      layer.on({
        mouseover: (e) => {
          e.target.setStyle({
            fillColor: "#93c5fd",
            weight: 3,
          });
        },
        mouseout: (e) => {
          e.target.setStyle(buildingStyle);
        },
      });
    }
  };

  return (
    <div className="campus-map-wrapper">
      <MapContainer
        center={[0, 0]}
        zoom={2}
        minZoom={14}
        maxZoom={21}
        className="campus-map-container"
        attributionControl={false}
      >
        <FitCustomMap roads={roadsData} buildings={buildingsData} />

        {/* Custom QGIS Roads (outer border + paved inner surface) */}
        <GeoJSON data={roadsData} style={roadOutlineStyle} />
        <GeoJSON data={roadsData} style={roadInnerStyle} />

        {/* Custom QGIS Buildings & Pins */}
        <GeoJSON
          data={buildingsData}
          style={buildingStyle}
          pointToLayer={(feature, latlng) =>
            L.marker(latlng, {
              icon: createPinIcon(feature.properties?.code || "•"),
            })
          }
          onEachFeature={onEachBuilding}
        />
      </MapContainer>

      {/* Optional Legend Overlay */}
      <div className="campus-legend">
        <div className="legend-item">
          <span className="legend-road"></span> Campus Roads
        </div>
        <div className="legend-item">
          <span className="legend-building"></span> Buildings
        </div>
        <div className="legend-item">
          <span className="legend-pin"></span> Landmarks
        </div>
      </div>
    </div>
  );
};

export default CampusMap;