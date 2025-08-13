import api from "./api";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT",
};
const getMasterBusiness = async () => {

  return await api
    .get(`/api/business/listmaster`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const getAllProductGroupCode = async () => {

  return await api
    .get(`/api/product/list-product-group-code`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}
const MasterService = {
  getMasterBusiness,
  getAllProductGroupCode
}

export default MasterService;