import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getDashboard = async (orderDate, orderEndDate) => {
  try {
    const params = {};
    if (orderDate) {
      params.orderDate = orderDate;
    }
    if (orderEndDate) {
      params.orderEndDate = orderEndDate;
    }
    const response = await axios.get(`${baseURL}/api/dashboard/get/list`, {
      headers,
      params, 
    });

    return response.data;
  } catch (error) {
    console.error(error.response);
    return Promise.reject(error.response.data);
  }
};

const getTopProduct = async (orderDate, orderEndDate) => {
  try {
    const params = {};
    if (orderDate) {
      params.orderDate = orderDate;
    }
    if (orderEndDate) {
      params.orderEndDate = orderEndDate;
    }
    const response = await axios.get(`${baseURL}/api/dashboard/get/list/top/product`, {
      headers,
      params, 
    });

    return response.data;
  } catch (error) {
    console.error(error.response);
    return Promise.reject(error.response.data);
  }
};

const getTopStyle = async (orderDate, orderEndDate) => {
  try {
    const params = {};
    if (orderDate) {
      params.orderDate = orderDate;
    }
    if (orderEndDate) {
      params.orderEndDate = orderEndDate;
    }
    const response = await axios.get(`${baseURL}/api/dashboard/get/list/top/style`, {
      headers,
      params, 
    });

    return response.data;
  } catch (error) {
    console.error(error.response);
    return Promise.reject(error.response.data);
  }
};

const getTopSku = async (orderDate, orderEndDate) => {
  try {
    const params = {};
    if (orderDate) {
      params.orderDate = orderDate;
    }
    if (orderEndDate) {
      params.orderEndDate = orderEndDate;
    }
    const response = await axios.get(`${baseURL}/api/dashboard/get/list/top/sku`, {
      headers,
      params, 
    });

    return response.data;
  } catch (error) {
    console.error(error.response);
    return Promise.reject(error.response.data);
  }
};

const getTotalProductType = async (orderDate, orderEndDate) => {
  try {
    const params = {};
    if (orderDate) {
      params.orderDate = orderDate;
    }
    if (orderEndDate) {
      params.orderEndDate = orderEndDate;
    }
    const response = await axios.get(`${baseURL}/api/dashboard/get/list/producttype`, {
      headers,
      params, 
    });

    return response.data;
  } catch (error) {
    console.error(error.response);
    return Promise.reject(error.response.data);
  }
};

const DashboardService = {
  getDashboard,
  getTopProduct,
  getTopStyle,
  getTopSku,
  getTotalProductType
};

export default DashboardService;
