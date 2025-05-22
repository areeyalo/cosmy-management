import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getDiscountData = async () => {
  return await axios
    .get(`${baseURL}/api/discount/get`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const saveOrUpdateDiscount = async (body, empId) => {
  return await axios
      .post(`${baseURL}/api/discount/saveorupdate?empId=${empId}`, body, { headers: headers })
      .then((response) => {
          return response.data;
      })
      .catch((error) => {
          console.log(error.response);
          return Promise.reject(error.response.data);
      });
};

const updateActive = async (body,empId) => {
  return await axios
    .put(`${baseURL}/api/discount/update/discount?empId=${empId}`, body, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const deleteDiscount = async (discId, empId) => {
  return await axios
      .delete(`${baseURL}/api/discount/delete?discId=${discId}&empId=${empId}`, {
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
  return await axios
    .get(`${baseURL}/api/discount/get/contractId/${contractId}`, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const testRunDiscountRate = async (orderNo, empId) => {
  return await axios
  .put(`${baseURL}/api/cal/discount/${orderNo}?userId=${empId}`, { headers: headers })
  .then((response) => {
    return response.data;
  })
  .catch((error) => {
    console.log(error.response);
    return Promise.reject(error.response.data);
  });
};

const clearTempDiscountRate = async (orderNo, empId) => {
  return await axios
  .delete(`${baseURL}/api/cal/discount/del/${orderNo}?userId=${empId}`, { headers: headers })
  .then((response) => {
    return response.data;
  })
  .catch((error) => {
    console.log(error.response);
    return Promise.reject(error.response.data);
  });
};

const saveDiscountRate = async (orderNo, empId) => {
  return await axios
  .put(`${baseURL}/api/cal/discount/${orderNo}/update/cal/discount?userId=${empId}`, { headers: headers })
  .then((response) => {
    return response.data;
  })
  .catch((error) => {
    console.log(error.response);
    return Promise.reject(error.response.data);
  });
};

const checkItemDiscount = async (orderNo) => {
   return await axios
    .get(`${baseURL}/api/discount/check/total/item/discount?orderNo=${orderNo}`, { headers: headers })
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
  checkItemDiscount
};

export default DiscountService;
