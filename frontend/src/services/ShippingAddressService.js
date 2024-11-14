import axios from 'axios';
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

// const getShippingAddressByParentCompany = async (parentCompany) => {
//     return await axios
//         .get(`${baseURL}/api/shippingaddress/parentCompany=${parentCompany}`, { headers: headers })
//         .then((response) => {
//             return response.data;
//         })
//         .catch((error) => {
//             console.log(error.response);
//             return Promise.reject(error.response.data);
//         });
// };

const getShippingData = async () => {
    return await axios
        .get(`${baseURL}/api/shippingaddress/list`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const saveOrUpdateShippingAddress = async (body, empId) => {
    return await axios
        .post(`${baseURL}/api/shippingaddress/saveorupdate?empId=${empId}`, body, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const updateShippingAddress = async (body, empId) => {
    return await axios
        .put(`${baseURL}/api/shippingaddress/saveorupdate?empId=${empId}`, body, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const deleteShipping = async (companyId, empId) => {
    return await axios
        .delete(`${baseURL}/api/shippingaddress/delete?companyId=${companyId}&empId=${empId}`, {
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

const ShippingAddressService = {
    //getShippingAddressByParentCompany,
    getShippingData,
    saveOrUpdateShippingAddress,
    updateShippingAddress,
    deleteShipping
};

export default ShippingAddressService;