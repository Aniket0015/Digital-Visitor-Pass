import axios from "axios"



async function campusBuldingsData(){
    try{
     let res = await axios.get("http://localhost:8080/api/campus/buildings");
     
     return  res.data;
    }
    catch(err){
        console.log(err);
       
    }
}

export default campusBuldingsData;