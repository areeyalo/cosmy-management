import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;

const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
      "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT",
  };
const getMasterBusiness = async ()=>{
    
      return await axios
        .get(`${baseURL}/api/master/business/list`, { headers: headers })
        .then((response) => {
          return response.data;
        })
        .catch((error) => {
          console.log(error.response);
          return Promise.reject(error.response.data);
        });
}
const MasterService = {
    getMasterBusiness
}

export default MasterService;