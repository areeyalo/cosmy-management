import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getProductData = async (pageNo, pageSize, search) => {
    return await axios
        .get(`${baseURL}/api/product/list`, {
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

const getAllProductData = async () => {
    return await axios
        .get(`${baseURL}/api/product/list/alls`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const getAllProductDataSortByName = async () => {
    return await axios
        .get(`${baseURL}/api/product/list/allsbyname`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const saveOrUpdateFileProduct = async (body, empId) => {

    const formData = new FormData();
    formData.append("createdOn", body.createdOn);
    formData.append("empId", empId);
    var json_arr = JSON.stringify(body.fileData);
    formData.append("fileData", json_arr);

    return axios.post(`${baseURL}/api/product/saveorupdatefile`, formData, {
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

const saveOrUpdateFormProduct = async (body, empId) => {

    return await axios
        .post(`${baseURL}/api/product/saveorupdateform?empId=${empId}`, body, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const updateFormProduct = async (body, empId) => {

    return await axios
        .post(`${baseURL}/api/product/updateform?empId=${empId}`, body, { headers: headers })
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
        const response = await axios.put(`${baseURL}/api/product/update/setflagdel?empId=${empId}`, body, { headers: headers });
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

const deleteProduct = async (productId, empId) => {
    return await axios
        .delete(`${baseURL}/api/product/delete?productId=${productId}&empId=${empId}`, {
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


const getNewCupSizes = async (productId, empId) => {
    return await axios
        .get(`${baseURL}/api/product/newcupsizes?productId=${productId}&empId=${empId}`, {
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

const getProductColors = async(productId)=>{
    return await axios.get(`${baseURL}/api/product/${productId}/colors`).then((response)=>{
        console.log("API Response:", response); // ✅ ตรวจสอบ response
        return response.data;
    })
}

// const saveOrUpdateProductColorFlagDel = async(productId)=>{
//     return await axios.post(`${baseURL}/api/product/colorflagdel/saveOrUpdate?productId=${productId}`).then((response)=>{
//         console.log("API Response SaveOrUpdateProductColorFlagDel:", response); // ✅ ตรวจสอบ response
//         return response.data;
//     })
// }

//main
const saveOrUpdateProductColorFlagDel = async (productId, updateData) => {
    return await axios.post(`${baseURL}/api/product/colorflagdel/saveOrUpdate?productId=${productId}`, updateData)
        .then((response) => {
            console.log("API Response SaveOrUpdateProductColorFlagDel:", response);
            return response.data;
        });
};



const ProductService = {
    getProductData,
    getAllProductData,
    getAllProductDataSortByName,
    saveOrUpdateFileProduct,
    saveOrUpdateFormProduct,
    updateFormProduct,
    updateFlagDel,
    deleteProduct,
    getNewCupSizes,
    getProductColors,
    saveOrUpdateProductColorFlagDel,
};

export default ProductService;
