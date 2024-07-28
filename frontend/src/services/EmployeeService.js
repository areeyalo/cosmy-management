import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};
const getEmployeebyId = async (empId) => {
  return await axios
    .get(`${baseURL}/api/employee/empId?empId=${empId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const addUserData = async (datas) => {
  return await axios
    .put(`${baseURL}/api/employee/add`, datas, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const updateFlagDelEmployee = async (datas) => {
  return await axios
    .put(`${baseURL}/api/employee/update`, datas, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};
const updateUserData = async (datas) => {
  return await axios
    .put(`${baseURL}/api/employee/updatedata`, datas, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};
const deleteEmployee = async (userId) => {
  return await axios
    .delete(`${baseURL}/api/employee/delete?userId=${userId}`, {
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
const EmployeeService = {
  getEmployeebyId,
  addUserData,
  updateFlagDelEmployee,
  updateUserData,
  deleteEmployee,
};

export default EmployeeService;
