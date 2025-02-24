// import axios from 'axios';
// const baseURL = process.env.REACT_APP_BASE_URL;

// const saveOrUpdateReqCompany = async (body, empId) => {
//     return await axios
//         .post(`${baseURL}/api/reqcompany/saveorupdate?empId=${empId}`, body, { headers: headers })
//         .then((response) => {
//             return response.data;
//         })
//         .catch((error) => {
//             console.log(error.response);
//             return Promise.reject(error.response.data);
//         });
// };

// // const findByCustomerId = async (custId) => {
// //     const url = `${baseURL}/api/trackstatus?customerId=${custId}`; 
// //     console.log("API URL:", url);  

// //     try {
// //         const response = await axios.get(url);
// //         return response.data;
// //     } catch (error) {
// //         console.error("Error fetching track status:", error);
// //         throw error;
// //     }

    
// // }

// const ReqCompanyService = {
//     //findByCustomerId
//     saveOrUpdateReqCompany
// };

// export default ReqCompanyService;