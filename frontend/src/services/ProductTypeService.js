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

const ProductTypeService = {
    getProductTypeData,
    getProductTypeAllData
};

export default ProductTypeService;
