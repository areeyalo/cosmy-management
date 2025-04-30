import axios from 'axios';
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const findByCustomerId = async (pageNo, pageSize, search, startDate, endDate, filterId_group) => {
    return await axios
        .get(`${baseURL}/api/approve/approveOrders`, { params: { pageNo, pageSize, sortBy: 'orderDate,stepId_group', search, startDate, endDate, filterId_group}, 
            headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });

}
  
  const flagDelete = (orderNo) => {
    return axios.put(`${baseURL}/api/order/update/${orderNo}`);
  }
  
  const getOrderShippingAddressByOrderNo = (orderNo) => {
    return axios.get(`${baseURL}/api/order/shippingAddress/${orderNo}`);
  }

  const getOrderDataDetail = async (orderNo) => {
    try {
      const response = await axios.get(`${baseURL}/api/approve/list/detail?orderNo=${orderNo}`);
      return response.data;
    } catch (error) {
      console.error("API Error:", error.response);
      return Promise.reject(error.response.data);
    }
};

const getOrderDetailDiscountRateNoCal = (orderNo) => {
    return axios.get(`${baseURL}/api/trackstatus/list/detail/discount/nocal?orderNo=${orderNo}`).then((response) => {
      return response.data;
    })
      .catch((error) => {
        console.log(error.response);
        return Promise.reject(error.response.data);
      });
  }

const getTempOrderDetailDiscountRateCal = (orderNo) => {
    return axios.get(`${baseURL}/api/trackstatus/list/detail/discount/temp/cal?orderNo=${orderNo}`).then((response) => {
      return response.data;
    })
      .catch((error) => {
        console.log(error.response);
        return Promise.reject(error.response.data);
      });
  }

const getOrderDetailDiscountRateCal = (orderNo) => {
    return axios.get(`${baseURL}/api/trackstatus/list/detail/discount/cal?orderNo=${orderNo}`).then((response) => {
      return response.data;
    })
      .catch((error) => {
        console.log(error.response);
        return Promise.reject(error.response.data);
      });
  }

const getStepIdGroup = async () => {
  const url = `${baseURL}/api/approve/stepIdGroup`; 
  try {
      const response = await axios.get(url);
      return response.data;
  } catch (error) {
      console.error("Error fetching stepIdGroup:", error);
      throw error;
  }
}

const ApproveOrdersService = {
    findByCustomerId,
    // getTrackStatusData,
    // getOrderByOrderNo,
    flagDelete,
    getOrderShippingAddressByOrderNo,
    getOrderDataDetail,
    getOrderDetailDiscountRateNoCal,
    getTempOrderDetailDiscountRateCal,
    getOrderDetailDiscountRateCal,
    getStepIdGroup
};

export default ApproveOrdersService;



