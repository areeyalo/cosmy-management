import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;

const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT",
};
const getUserAll = async () => {

  return await axios
    .get(`${baseURL}/api/user/list`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const getUserAllSearch = async (pageNo, pageSize, search) => {
  //http://localhost:8082/api/user/list/query?pageNo=0&pageSize=10&sortBy=empId
  return await axios
      .get(`${baseURL}/api/user/list/query`, {
          params: { pageNo, pageSize, sortBy: 'empId', search },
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

const getUserbyEmpId = async (empId)=> {
  return await axios
    .get(`${baseURL}/api/user/get?empId=${empId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}


const getRole = async ()=> {
  return await axios
    .get(`${baseURL}/api/user/role`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}


const UserService = {
  getUserAll,
  getUserAllSearch,
  getUserbyEmpId,
  getRole,
};

export default UserService;
