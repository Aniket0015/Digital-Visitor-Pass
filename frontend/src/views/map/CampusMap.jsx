
import {useEffect, useState} from 'react';
import { MapContainer, TileLayer, Marker, Popup,useMap } from 'react-leaflet';

import 'leaflet/dist/leaflet.css';
import useMapController from '../../controllers/MapController';

const CAMPUS_LOCATION = [30.516, 76.659];
   
const ChangeMapView = ({ coordinates }) => {
  const map = useMap();

  useEffect(() => {
    if (coordinates) {
      map.flyTo(coordinates, 18);
    }
  }, [coordinates, map]);

  return null;
};
const CampusMap = () => {
const { buildings, loading, error } = useMapController();
  const [userLocation,setUserLocation ]= useState(null);
  const getUserLocation = ()=>{
   
    if(navigator.geolocation){
        navigator.geolocation.getCurrentPosition((position)=>{
          const { latitude, longitude } = position.coords;
          setUserLocation([latitude,longitude]);
        }, (error) => {
        console.error('Error getting user location:', error);
    })
    }else{
      console.log("error to get user location ");
    }
  }

  useEffect(()=>{
    getUserLocation();
  },[])
  if (loading) return <p>Loading campus buildings...</p>;
  if (error) return <p>Error: {error}</p>;
  return (
    
    <MapContainer
      center={[30.516, 76.659]}
      zoom={16}
      style={{ height: '100vh', width: '100%', }} zoomAnimation={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
     {buildings.map((obj)=>
           obj.latitude != null && obj.longitude != null ? <Marker key={obj.id} position={[obj.latitude, obj.longitude]}> 
              <Popup>
                {obj.name}
              </Popup>

          </Marker>
      :null
     )}

   
     {
     userLocation &&( <><Marker position={ userLocation?userLocation:[30.516, 76.659]}>
        <Popup>
          user
        </Popup>
      </Marker>
      <ChangeMapView coordinates={userLocation}/></>)
      }

    </MapContainer>
  );
};

export default CampusMap;
