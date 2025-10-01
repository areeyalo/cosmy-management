import api from "./api";
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};


const ExportOrderNoList = async (startDate, endDate, search, pageNo, rowsPerPage) => {
  
  return await api
    .get(`/api/export/list?`, {
      params: { search, startDate, endDate, pageNo, rowsPerPage },
      headers: headers
    })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });

}
const ExportService = {
    ExportOrderNoList
   
}

export default ExportService;