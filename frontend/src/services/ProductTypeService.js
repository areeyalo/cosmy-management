import api from "./api";
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getProductTypeData = async (pageNo, pageSize, search) => {
    return await api
        .get(`/api/producttype/list`, {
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

const getProductTypeAllData = async () => {
    return await api
        .get(`/api/producttype/list/all`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            return Promise.reject(error.response.data);
        });
};

const getProductTypeAllActiveData = async () => {
    return await api
        .get(`/api/producttype/list/all-active`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            return Promise.reject(error.response.data);
        });
};

const updateFlagDel = async (body, empId) => {
    try {
        const response = await api.put(`/api/producttype/update/setflagdel?empId=${empId}`, body, { headers: headers });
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

const updateIsCalDiscountRate = async (body, empId) => {
    try {
        const response = await api.put(`/api/producttype/update/setcaldiscountrate?empId=${empId}`, body, { headers: headers });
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


const ProductTypeService = {
    getProductTypeData,
    getProductTypeAllData,
    getProductTypeAllActiveData,
    updateFlagDel,
    updateIsCalDiscountRate
};

export default ProductTypeService;
