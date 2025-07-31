import api from "./api";
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getSaleOrder = (orderNo) => {
    return api.get(`/api/approve/saledata?orderNo=${orderNo}`).then((response) => {
      return response.data;
    })
      .catch((error) => {
        console.log(error.response);
        return Promise.reject(error.response.data);
      });
  }

  const getSaleOrderDetail = (orderNo) => {
    return api.get(`/api/approve/list/detail?orderNo=${orderNo}`).then((response) => {
      return response.data;
    })
      .catch((error) => {
        console.log(error.response);
        return Promise.reject(error.response.data);
      });
  }

  const saveApproveOrder = async (orderNo, empId) => {
    return await api
      .put(`/api/approve/${orderNo}/update/approve?userId=${empId}`, { headers: headers })
      .then((response) => {
        return response.data;
      })
      .catch((error) => {
        console.log(error.response);
        return Promise.reject(error.response.data);
      });
  };

const ApproveOrdersService = {
    getSaleOrder,
    getSaleOrderDetail,
    saveApproveOrder
};

export default ApproveOrdersService;



