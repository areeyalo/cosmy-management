import api from "./api";
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getCompanyAllData = async () => {
    return await api
        .get(`/api/company/list/all`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const getCompanyData = async () => {
    return await api
        .get(`/api/company/list`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const getParentCompanyData = async () => {
    return await api
        .get(`/api/company/list/parent/company`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const saveOrUpdateCompany = async (body, empId) => {
    return await api
        .post(`/api/company/saveorupdate?empId=${empId}`, body, { headers: headers })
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
        const response = await api.put(`/api/company/update/company?empId=${empId}`, body, { headers: headers });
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

const deleteCompany = async (companyId, empId) => {
    return await api
        .delete(`/api/company/delete?companyId=${companyId}&empId=${empId}`, {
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


const CompanyService = {
    getCompanyData,
    saveOrUpdateCompany,
    updateFlagDel,
    deleteCompany,
    getParentCompanyData,
    getCompanyAllData
};

export default CompanyService;
