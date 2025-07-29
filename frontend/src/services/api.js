import axios from 'axios';
import TokenService from './TokenService';
import Swal from "sweetalert2";
const api = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token = TokenService.getAccessToken();
  if (token) {
    config.headers["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      const currentPath = window.location.pathname;
      TokenService.removeUser();

      if (currentPath !== "/") {
        Swal.fire({
          icon: "warning",
          title: "Warning",
          text: "Session expired. Please login again!",
          confirmButtonText: "OK",
        }).then((result) => {
          if (result.isConfirmed) {
            sessionStorage.setItem("error_message", "Session expired. Please login again.");
            window.location.href = "/";
          }
        });
      }
    }
    return Promise.reject(error);
  }
);

export default api;
