import api from "./api";
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const updateCupSizeFlagDel = async (body, empId) => {
  try {
    const response = await api.put(`/api/cupsizes/update/setflagdel?empId=${empId}`, body, { headers: headers });
    return response.data;
  } catch (error) {
    if (error.response && error.response.data) {
      console.log(error.response.data);
      return Promise.reject(error.response.data);
    } else {
      console.error(error);
      return Promise.reject('An error occurred while updating the flagDel status.');
    }
  }
};


const CupSizesService = {
  updateCupSizeFlagDel,
};

export default CupSizesService;
