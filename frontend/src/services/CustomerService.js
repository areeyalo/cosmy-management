import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getCustomerData = async (pageNo, pageSize, search) => {
  return await axios
    .get(`${baseURL}/api/customer/list`, { 
      params: { pageNo, pageSize, sortBy: 'companyCode', search}, 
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

const getRoleCustsData = async () => {
  return await axios
    .get(`${baseURL}/api/customer/roles/list`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const saveOrUpdateCustomer = async (body,empId) => {
  return await axios
      .post(`${baseURL}/api/customer/saveorupdate?empId=${empId}`, body, { headers: headers })
      .then((response) => {
          return response.data;
      })
      .catch((error) => {
          console.log(error.response);
          return Promise.reject(error.response.data);
      });
};

const updateFlagDel = async (body, empId) => {
  try {
      const response = await axios.put(`${baseURL}/api/customer/update/customer?empId=${empId}`, body, { headers: headers });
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

const deleteCustomer = async (username,empId) => {
  return await axios
    .delete(`${baseURL}/api/customer/delete?username=${username}&empId=${empId}`, {
      headers: headers,
    })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const getCheckUsername = async (username) => {
  return await axios
    .get(`${baseURL}/api/customer/check/${username}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const CustomerService = {
    getCustomerData,
    getRoleCustsData,
    updateFlagDel,
    deleteCustomer,
    saveOrUpdateCustomer,
    getCheckUsername
};

export default CustomerService;
