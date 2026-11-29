import { useState, useEffect } from "react";
import campusBuldingsData from "../services/mapService";
function useMapController() {
  let [loading, setLoading] = useState(true);
  let [error, setError] = useState(null);
  let [buildings, setBuildings] = useState([]);

  useEffect(() => {
    async function fetctBuilding() {
      try {
        setLoading(true);
        const data = await campusBuldingsData();
        setBuildings(data);
        setLoading(false);
      } catch (err) {
        setError(err.message || "Failed to load buildings");
      } finally {
        setLoading(false);
      }
    }
    fetctBuilding();
  }, []);
  return { buildings, loading, error };
}

export default useMapController;
