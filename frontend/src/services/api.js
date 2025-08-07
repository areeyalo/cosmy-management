import axios from 'axios';
import TokenService from './TokenService';
import Swal from "sweetalert2";
const api = axios.create({
  baseURL: process.env.REACT_APP_BASE_URL,
});

api.interceptors.request.use(
  (config) => {
    const token = TokenService.getAccessToken();
    console.log(token)
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// api.interceptors.response.use(
//   (response) => response,
//   (error) => {
//       if (error.response && error.response.status === 401) {
//       const currentPath = window.location.pathname;
      
//       if (currentPath !== "/login") {
//         Swal.fire({
//           icon: "warning",
//           title: "Warning",
//           text: "Session expired. Please login again!",
//           confirmButtonText: "OK",
//           allowOutsideClick: false, 
//           allowEscapeKey: false  
//         }).then((result) => {
//           if (result.isConfirmed) {
//           TokenService.removeUser();
//           sessionStorage.setItem("error_message", "Session expired. Please login again.");
//           window.location.replace("/");
//           }
//         });
//       }

//     }

//     return Promise.reject(error);
//   }
// );


export default api;
