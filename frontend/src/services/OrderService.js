import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getOrderData = async (pageNo, pageSize) => {
  return await axios
    .get(`${baseURL}/api/order/list`, {
      params: { pageNo, pageSize, sortBy: 'orderNo' },
      headers: headers
    })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const getOrderDataDetail = async (orderNo) => {
  return await axios
    .get(`${baseURL}/api/order/list/detail?orderNo=${orderNo}`)
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const updateStatusCheckQty = (orderNo) => {
  return axios.put(`${baseURL}/api/order/${orderNo}/status`).then((response) => {
    return response.data;
  })
  .catch((error) => {
    console.log(error.response);
    return Promise.reject(error.response.data);
  });
};

const OrderService = {
  getOrderData,
  getOrderDataDetail,
  updateStatusCheckQty
};

export default OrderService;
