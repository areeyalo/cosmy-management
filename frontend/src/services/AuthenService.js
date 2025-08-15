import api from "./api";
import TokenService from "./TokenService";
const baseURL = process.env.REACT_APP_BASE_URL;

const login = async (username, password) => {
  let headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
      "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT",
  };
  let datas = {
    username,
    password,
  };
  return await api
    .post(`/api/auth/signin`, datas, { headers: headers })
    .then((response) => {
      console.log(response);
      if (response.data.accessToken) {
        let accessToken = response.data.accessToken;
        TokenService.setUser(response.data);
      }

      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error);
    });
};

const setUserDetail = (data) => {
  localStorage.setItem("nameTh", data.nameTh);
  localStorage.setItem("surnameTh", data.surnameTh);
  localStorage.setItem("role", data.role);
  localStorage.setItem("empId", data.empId);
};
const removeUserDetail = (data) => {
  localStorage.removeItem("accessToken");
  localStorage.removeItem("nameTh");
  localStorage.removeItem("surnameTh");
  localStorage.removeItem("role");
  localStorage.removeItem("empId");
};

const checkSession = () => {
  const accessToken = TokenService.getAccessToken();
  if (!accessToken) {
    sessionStorage.setItem(
      "error_message",
      "You cannot access page. Please Login"
    );
    window.location.href = "/";
  }
};

const bypassAuth = async (empId) => {
  return await api
    .post(`/api/auth/bypass?empId=${empId}`)
    .then((response) => {
      console.log(response);
      if (response.data.accessToken) {
        let accessToken = response.data.accessToken;
        TokenService.setUser(response.data);
        console.log(
          localStorage.getItem("user", JSON.stringify(response.data))
        );
      }

      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error);
    });
};

const authendService = {
  login,
  setUserDetail,
  removeUserDetail,
  checkSession,
  bypassAuth
};
export default authendService;
