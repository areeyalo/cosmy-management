import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getColorHexData = async (pageNo, pageSize, search) => {
    return await axios
        .get(`${baseURL}/api/colorhex/list`, {
            params: { pageNo, pageSize, sortBy: 'colorId', search },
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

const getAllColorHexData = async () => {
    return await axios
        .get(`${baseURL}/api/colorhex/list/alls`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};


const saveOrUpdateColorHex = async (body, empId) => {
    return await axios
        .post(`${baseURL}/api/colorhex/saveorupdate?empId=${empId}`, body, { headers: headers })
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
        const response = await axios.put(`${baseURL}/api/colorhex/update/setflagdel?empId=${empId}`, body, { headers: headers });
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

const deleteColorHex = async (colorId, empId) => {
    return await axios
        .delete(`${baseURL}/api/colorhex/delete?colorId=${colorId}&empId=${empId}`, {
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

const ColorHexService = {
    getColorHexData,
    getAllColorHexData,
    saveOrUpdateColorHex,
    updateFlagDel,
    deleteColorHex
};

export default ColorHexService;
