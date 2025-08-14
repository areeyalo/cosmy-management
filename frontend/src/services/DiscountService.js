import api from "./api";
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getDiscountData = async () => {
  return await api
    .get(`/api/discount/get`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const saveOrUpdateDiscount = async (body, empId) => {
  return await api
    .post(`/api/discount/saveorupdate?empId=${empId}`, body, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const updateActive = async (body, empId) => {
  return await api
    .put(`/api/discount/update/discount?empId=${empId}`, body, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const deleteDiscount = async (discId, empId) => {
  return await api
    .delete(`/api/discount/delete?discId=${discId}&empId=${empId}`, {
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

const getByContractId = async (contractId) => {
  return await api
    .get(`/api/discount/get/contractId/${contractId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const testRunDiscountRate = async (orderNo, empId) => {
  return await api
    .put(`/api/cal/discount/${orderNo}?userId=${empId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const clearTempDiscountRate = async (orderNo, empId) => {
  return await api
    .delete(`/api/cal/discount/del/${orderNo}?userId=${empId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const saveDiscountRate = async (orderNo, empId) => {
  return await api
    .put(`/api/cal/discount/${orderNo}/update/cal/discount?userId=${empId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const checkItemDiscount = async (orderNo) => {
  return await api
    .get(`/api/discount/check/total/item/discount?orderNo=${orderNo}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const testRunDiscountRateNotype = async (orderNo, empId) => {
  return await api
    .put(`/api/cal/discount/notype/${orderNo}?userId=${empId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const checkTypeProduct = async (orderNo) => {
  return await api
    .get(`/api/cal/discount/checkType/${orderNo}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const stockShortage = async (orderNo, userId) => {
  return await api
    .put(`/api/order/${orderNo}/stock/shortage?userId=${userId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const DiscountService = {
  getDiscountData,
  updateActive,
  saveOrUpdateDiscount,
  deleteDiscount,
  getByContractId,
  testRunDiscountRate,
  clearTempDiscountRate,
  saveDiscountRate,
  checkItemDiscount,
  testRunDiscountRateNotype,
  checkTypeProduct,
  stockShortage
};

export default DiscountService;
