import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const getEmployeebyId = async (empId)=>{
    let headers = {
        "Content-Type": "application/json",
        "Access-Control-Allow-Origin": "*",
        "Access-Control-Allow-Headers":
          "Origin, X-Requested-With, Content-Type, Accept",
        "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT",
      };
      return await axios
        .get(`${baseURL}/api/employee/empId?empId=${empId}`, { headers: headers })
        .then((response) => {
          return response.data;
        })
        .catch((error) => {
          console.log(error.response);
          return Promise.reject(error);
        });
}
const EmployeeService = {
    getEmployeebyId
}

export default EmployeeService;