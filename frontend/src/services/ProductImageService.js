import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getProductImageData = async (pageNo, pageSize, search) => {
    return await axios
        .get(`${baseURL}/api/productimage/list`, {
            params: { pageNo, pageSize, sortBy: 'productId', search },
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

const saveOrUpdateProductImage = async (body, empId) => {

    const formData = new FormData();
    formData.append("productId", body.productId);
    formData.append("colorCode", body.colorCode);
    formData.append("hexColorCode", body.hexColorCode);
    formData.append("empId", empId);

    for (let i = 0; i < body.objFile[0].length; i++) {
        formData.append("file", body.objFile[0][i], body.objFile[0][i].name);
    }

    return axios.post(`${baseURL}/api/productimage/saveorupdate`, formData, {
        headers: {
            "Content-Type": "multipart/form-data",
        },
    }).then((response) => {
        return response.data;
    }).catch((error) => {
        console.log(error.response);
        return Promise.reject(error.response.data);
    });
};

const updateFlagHeadProductImage = async (body, empId) => {

    const formData = new FormData();
    formData.append("productId", body.productId);
    formData.append("colorCode", body.colorCode);
    formData.append("hexColorCode", body.hexColorCode);
    formData.append("imageHead", body.imageHead == true ? 1 : 0);
    formData.append("imageId", body.imageId);
    formData.append("imageNo", body.imageNo);
  
    return axios
        .post(`${baseURL}/api/productimage/updateimagehead?empId=${empId}`, formData, { headers: headers })
        .then((response) => {
            return response.data;
        }).catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });

};

const updateFlagDel = async (body, empId) => {
    try {
        const response = await axios.put(`${baseURL}/api/productimage/update/setflagdel?empId=${empId}`, body, { headers: headers });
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

const deleteProductImage = async (imageId, empId) => {
    return await axios
        .delete(`${baseURL}/api/productimage/delete?imageId=${imageId}&empId=${empId}`, {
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

const deleteProductImageAll = async (productId, colorCode, empId) => {
    return await axios
        .delete(`${baseURL}/api/productimage/deleteall?productId=${productId}&colorCode=${colorCode}&empId=${empId}`, {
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

const ProductImageService = {
    getProductImageData,
    saveOrUpdateProductImage,
    updateFlagHeadProductImage,
    updateFlagDel,
    deleteProductImage,
    deleteProductImageAll
};

export default ProductImageService;
