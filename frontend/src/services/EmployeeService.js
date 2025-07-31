import api from "./api";

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};
const getEmployeebyId = async (empId) => {
  return await api
    .get(`/api/employee/empId?empId=${empId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const addUserData = async (datas) => {
  return await api
    .put(`/api/employee/add`, datas, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const updateFlagDelEmployee = async (datas) => {
  return await api
    .put(`/api/employee/update`, datas, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};
const updateUserData = async (datas) => {
  return await api
    .put(`/api/employee/updatedata`, datas, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};
const deleteEmployee = async (userId) => {
  return await api
    .delete(`/api/employee/delete?userId=${userId}`, {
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
