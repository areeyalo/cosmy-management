import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};


const getProductTypeAllData = async () => {
    return await axios
        .get(`${baseURL}/api/producttype/list/all`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const getProductTypeData = async () => {
    return await axios
        .get(`${baseURL}/api/producttype/list`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const saveOrUpdateProductType = async (body, empId) => {
    return await axios
        .post(`${baseURL}/api/producttype/saveorupdate?empId=${empId}`, body, { headers: headers })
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
        const response = await axios.put(`${baseURL}/api/producttype/update/setflagdel?empId=${empId}`, body, { headers: headers });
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

const deleteProductType = async (productId, empId) => {
    return await axios
        .delete(`${baseURL}/api/producttype/delete?productTypeId=${productId}&empId=${empId}`, {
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

const ProductTypeService = {
    getProductTypeAllData,
    getProductTypeData,
    saveOrUpdateProductType,
    updateFlagDel,
    deleteProductType
};

export default ProductTypeService;
