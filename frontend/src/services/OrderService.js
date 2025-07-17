import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getOrderData = async (stepId, pageNo, pageSize) => {

  return await axios.get(`${baseURL}/api/order/list?pageNo=${pageNo}&pageSize=${pageSize}&sortBy=orderNo&stepId=${stepId}`)
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const getOrderDataDetailByBusName = async (orderNo, busNames) => {
  console.log("busNames array before API call:", busNames);

  if (Array.isArray(busNames) && busNames.length > 0) {
    const busNameParam = busNames.map(busName => `busName=${encodeURIComponent(busName)}`).join('&');

    try {
      const response = await axios.get(`${baseURL}/api/order/list/detail/busName?orderNo=${orderNo}&${busNameParam}`);
      return response.data;
    } catch (error) {
      console.error("API Error:", error.response);
      return Promise.reject(error.response.data);
    }
  } else {
    console.error("Invalid busNames array or empty busNames.");
    throw new Error("Invalid busNames array or empty busNames.");
  }
};

const getOrderDataDetailNotConfirmByBusName = async (orderNo, busNames) => {
  console.log("busNames array before API call:", busNames);

  if (Array.isArray(busNames) && busNames.length > 0) {
    const busNameParam = busNames.map(busName => `busName=${encodeURIComponent(busName)}`).join('&');

    try {
      const response = await axios.get(`${baseURL}/api/order/list/detail/busName-not-cf?orderNo=${orderNo}&${busNameParam}`);
      return response.data;
    } catch (error) {
      console.error("API Error:", error.response);
      return Promise.reject(error.response.data);
    }
  } else {
    console.error("Invalid busNames array or empty busNames.");
    throw new Error("Invalid busNames array or empty busNames.");
  }
};


const getOrderDataDetail = async (orderNo) => {
  try {
    const response = await axios.get(`${baseURL}/api/order/list/detail?orderNo=${orderNo}`);
    return response.data;
  } catch (error) {
    console.error("API Error:", error.response);
    return Promise.reject(error.response.data);
  }
};

const getStatusOrderDetail = async (orderNo, listBusname) => {
  if (Array.isArray(listBusname) && listBusname.length > 0) {
    const busNameParams = listBusname.map((obj) => `busName=${encodeURIComponent(obj.busName)}`).join('&');
    try {
      const response = await axios.get(`${baseURL}/api/order/statusOrder/detail?orderNo=${orderNo}&${busNameParams}`);
      return response.data;
    } catch (error) {
      console.error("API Error:", error.response);
      return Promise.reject(error.response.data);
    }
  } else {
    console.error("Invalid busNames array or empty busNames.");
    throw new Error("Invalid busNames array or empty busNames.");
  }
};

// const updateStatusCheckQty = (orderNo) => {
//   return axios.put(`${baseURL}/api/order/${orderNo}/status`).then((response) => {
//     return response.data;
//   })
//     .catch((error) => {
//       console.log(error.response);
//       return Promise.reject(error.response.data);
//     });
// };

//ดั้งเดิม
const updateStatusCheckQty = (orderNo, listBusname, empId) => {
  if (Array.isArray(listBusname) && listBusname.length > 0) {
    const busNameParams = listBusname.map((busName) => `busName=${encodeURIComponent(busName)}`).join('&');
    try {
      return axios.put(`${baseURL}/api/order/check-stock?orderNo=${orderNo}&${busNameParams}&empId=${empId}`);
    } catch (error) {
      console.error("API Error:", error.response);
      return Promise.reject(error.response.data);
    }
  } else {
    console.error("Invalid busNames array or empty busNames.");
    throw new Error("Invalid busNames array or empty busNames.");
  }
};

const updateEachStatusCheckQty = (orderNo, productName, color, listBusname, empId) => {
  if (Array.isArray(listBusname) && listBusname.length > 0) {
    const busNameParams = listBusname.map((busName) => `busName=${encodeURIComponent(busName)}`).join('&');
    try {
      return axios.put(`${baseURL}/api/order/check-each-stock?orderNo=${orderNo}&productName=${productName}&color=${color}&${busNameParams}&empId=${empId}`);
    } catch (error) {
      console.error("API Error:", error.response);
      return Promise.reject(error.response.data);
    }
  } else {
    console.error("Invalid busNames array or empty busNames.");
    throw new Error("Invalid busNames array or empty busNames.");
  }
};

const getOrderDetailDiscountRateNoCal = (orderNo) => {
  return axios.get(`${baseURL}/api/order/list/detail/discount/nocal?orderNo=${orderNo}`).then((response) => {

    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const getTempOrderDetailDiscountRateCal = (orderNo) => {
  return axios.get(`${baseURL}/api/order/list/detail/discount/temp/cal?orderNo=${orderNo}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const getOrderDetailDiscountRateCal = (orderNo) => {
  return axios.get(`${baseURL}/api/order/list/detail/discount/cal?orderNo=${orderNo}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const getSalesOrderDetailDiscountRateCal = (orderNo) => {
  return axios.get(`${baseURL}/api/order/list/detail/discount/salescal?orderNo=${orderNo}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const calculateDiscountRate = (orderNo, createdBy) => {
  return axios.put(`${baseURL}/api/order/${orderNo}/cal/discount?createdBy=${createdBy}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}


const PrintPackingList = async (startDate, endDate, search, pageNo, rowsPerPage) => {

  return await axios
    .get(`${baseURL}/api/order/printpacking?`, {
      params: { search, startDate, endDate, pageNo, rowsPerPage },
      headers: headers
    })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });

}
// const PrintPackingListWithPaging = async (startDate, endDate, search, pageNo, rowsPerPage) => {
//   return await axios
//     .get(`${baseURL}/api/order/printpacking-paging`, {
//       params: { search, startDate, endDate, pageNo, rowsPerPage },
//       headers: headers
//     })
//     .then((response) => {
//       return response.data;
//     })
//     .catch((error) => {
//       console.log(error.response);
//       return Promise.reject(error.response.data);
//     });
// };


const downloadPackingReport = async (orderno) => {
  return await axios.get(`${baseURL}/api/order/printpacking/orderno/${orderno}`, {
    responseType: "blob",
  });
};

const previewPackingReport = async (orderno) => {
  return await axios.get(`${baseURL}/api/order/printpacking/orderno/${orderno}`, {
    responseType: "blob",
  });
};

const downloadSummaryReport = async (orderno) => {
  return await axios.get(`${baseURL}/api/order/printSummaryReport/orderno/${orderno}`, {
    responseType: "blob",
  });
};
const deleteCalculateDiscountRate = (orderNo, createdBy) => {
  return axios.put(`${baseURL}/api/order/${orderNo}/delete/total?createdBy=${createdBy}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const updateCalculateDiscountRate = (orderNo, createdBy) => {
  return axios.put(`${baseURL}/api/order/${orderNo}/update/cal/discount?createdBy=${createdBy}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const getOrderByBusNameData = async (pageNo, pageSize, stepId, listBusname) => {
  if (!Array.isArray(listBusname) || listBusname.length === 0) {
    throw new Error("Invalid or empty busNames array.");
  }

  const busNameParams = listBusname.map((bus) => `busName=${encodeURIComponent(bus.busName)}`).join('&');

  const url = `${baseURL}/api/order/list/check-stock?pageNo=${pageNo}&pageSize=${pageSize}&sortBy=orderNo&stepId=${stepId}&${busNameParams}`;

  try {
    const response = await axios.get(url);
    console.log(busNameParams)
    return response.data;
  } catch (error) {
    console.error("Error fetching order data:", error.response || error.message);
    throw error.response?.data || error.message;
  }
};

const checkStockOrder = async (order) => {
  try {
    const response = await axios.get(`${baseURL}/api/order/check-stock-order/${order}`);
    return response.data;
  } catch (error) {
    console.error("API Error:", error.response);
    return Promise.reject(error.response.data);
  }
}

const updateStockByOrder = (orderNo) => {
  return axios.put(`${baseURL}/api/order/update-stock/${orderNo}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const updateStatusCheckStockByCenter = (orderNo, empId) => {
  return axios.put(`${baseURL}/api/order/update-status-check-stock?orderNo=${orderNo}&empId=${empId}`).then((response) => {
    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const getOrderSAPInfo = (orderNo) => {
  return axios.get(`${baseURL}/api/order/list/sapinfo?orderNo=${orderNo}`).then((response) => {

    return response.data;
  })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
}

const testRunSalesOrder = async (body, empId) => {
  axios.defaults.timeout = 100000;
  return await axios
    .post(`${baseURL}/api/salesorder/create/testRun?empId=${empId}`, body, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const createSalesOrder = async (body, empId) => {
  axios.defaults.timeout = 100000;
  return await axios
    .post(`${baseURL}/api/salesorder/create/actualRun?empId=${empId}`, body, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const getCountTotalOrderData = async () => {

  return await axios.get(`${baseURL}/api/order/countwaitcreate`)
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const getDocFlow = async (body, empId) => {
  axios.defaults.timeout = 100000;
  return await axios
    .post(`${baseURL}/api/docflow/updatebill?empId=${empId}`, body, { headers: headers })
    .then((response) => {
      return response.data;
    })
    .catch((error) => {
      console.log(error.response);
      return Promise.reject(error.response.data);
    });
};

const OrderService = {
  getOrderData,
  getOrderDataDetailByBusName,
  getOrderDataDetailNotConfirmByBusName,
  updateStatusCheckQty,
  getOrderDetailDiscountRateNoCal,
  getTempOrderDetailDiscountRateCal,
  getOrderDetailDiscountRateCal,
  getSalesOrderDetailDiscountRateCal,
  calculateDiscountRate,
  deleteCalculateDiscountRate,
  updateCalculateDiscountRate,
  getOrderByBusNameData,
  getOrderDataDetail,
  checkStockOrder,
  updateStatusCheckStockByCenter,
  updateStockByOrder,
  getOrderSAPInfo,
  testRunSalesOrder,
  createSalesOrder,
  getCountTotalOrderData,
  getDocFlow,
  PrintPackingList,
  downloadPackingReport,
  previewPackingReport,
  downloadSummaryReport,
  updateEachStatusCheckQty,
  getStatusOrderDetail

};

export default OrderService;
