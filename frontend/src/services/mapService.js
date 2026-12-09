const API_BASE = "http://localhost:8080/api/campus";

export const fetchCampusBuildings = async () => {
  const response = await fetch(`${API_BASE}/buildings`);
  if (!response.ok) throw new Error("Failed to fetch campus buildings");
  return response.json();
};

export const fetchCampusRoads = async () => {
  const response = await fetch(`${API_BASE}/roads`);
  if (!response.ok) throw new Error("Failed to fetch campus roads");
  return response.json();
};

export const fetchShortestRoute = async (startLat, startLng, endLat, endLng) => {
  const params = new URLSearchParams({
    startLat: String(startLat),
    startLng: String(startLng),
    endLat: String(endLat),
    endLng: String(endLng),
  });
  const response = await fetch(`${API_BASE}/route?${params.toString()}`);
  if (!response.ok) throw new Error("Failed to calculate shortest route");
  return response.json();
};