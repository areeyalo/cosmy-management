import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getContractDataAll = async () => {
    return await axios
        .get(`${baseURL}/api/contract/list/all`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const getContractData = async (pageNo, pageSize, companyId) => {
    return await axios
        .get(`${baseURL}/api/contract/list`, { 
            params: { pageNo, pageSize, sortBy: 'companyId', companyId}, 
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

const saveOrUpdateContract = async (body,empId) => {
    return await axios
        .post(`${baseURL}/api/contract/saveorupdate?empId=${empId}`, body, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
  };

const updateActive = async (body,empId) => {
    try {
        const response = await axios.put(`${baseURL}/api/contract/update/contract?empId=${empId}`, body, { headers: headers });
        return response.data;
    } catch (error) {
        if (error.response && error.response.data) {
            console.log(error.response.data);
            return Promise.reject(error.response.data);
        } else {
            console.error(error);
            return Promise.reject('An error occurred while updating the active status.');
        }
    }
};

const deleteContract = async (contractId,empId) => {
    return await axios
      .delete(`${baseURL}/api/contract/delete?contractId=${contractId}&empId=${empId}`, {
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

  const getCheckDate = async (companyId, contractStart, contractEnd) => {
    return await axios
        .get(`${baseURL}/api/contract/checkdate?companyId=${companyId}&contractStart=${contractStart}&contractEnd=${contractEnd}`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const getCheckContract = async (orderNo, date) => {
    return await axios
        .get(`${baseURL}/api/contract/checkContract?orderNo=${orderNo}&date=${date}`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const ContractService = {
    getContractData,
    saveOrUpdateContract,
    updateActive,
    deleteContract,
    getCheckDate,
    getContractDataAll,
    getCheckContract
};

export default ContractService;
