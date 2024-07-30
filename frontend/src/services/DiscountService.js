import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getDiscountData = async () => {
  return await axios
    .get(`${baseURL}/api/discount/get`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};
const DiscountService = {
  getDiscountData,
};

export default DiscountService;
