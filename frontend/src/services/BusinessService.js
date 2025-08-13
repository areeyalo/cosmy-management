import api from "./api";
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getBusinessData = async (pageNo, pageSize, search) => {
    return await api
        .get(`/api/business/list`, {
            params: { pageNo, pageSize, sortBy: 'sort', search },
            headers: headers
        })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            return Promise.reject(error.response.data);
        });
};

const getBusinessAllData = async () => {
    return await api
        .get(`/api/business/list/all`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            return Promise.reject(error.response.data);
        });
};

const getBusinessAllActiveData = async () => {
    return await api
        .get(`/api/business/list/all-active`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            return Promise.reject(error.response.data);
        });
};

const getBusinessAllSearch = async (pageNo, pageSize, search) => {
    //http://localhost:8082/api/business/list/query?pageNo=0&pageSize=10&sortBy=busId
    return await api
        .get(`/api/business/list/query`, {
            params: { pageNo, pageSize, sortBy: 'busId', search },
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

const updateFlagDel = async (body, empId) => {
    try {
        const response = await api.put(`/api/business/update/setflagdel?empId=${empId}`, body, { headers: headers });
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

const updateBusinessData = async (datas) => {
    return await api
        .put(`/api/business/updatedata`, datas, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const saveOrUpdateBusiness = async (body, empId) => {

    return await api
        .post(`/api/business/saveorupdate?empId=${empId}`, body, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const BusinessService = {
    getBusinessData,
    getBusinessAllData,
    getBusinessAllActiveData,
    getBusinessAllSearch,
    updateFlagDel,
    updateBusinessData,
    saveOrUpdateBusiness
};

export default BusinessService;
