import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getCompanyData = async () => {
    return await axios
        .get(`${baseURL}/api/company/get`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const saveOrUpdateCompany = async (body) => {
    return await axios
        .post(`${baseURL}/api/company/saveorupdate`, body, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const updateFlagDel = async (body) => {
    try {
        const response = await axios.put(`${baseURL}/api/company/update/company`, body, { headers: headers });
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

const deleteCompany = async (companyCode) => {
    return await axios
      .delete(`${baseURL}/api/company/delete?companyCode=${companyCode}`, {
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

const CompanyService = {
    getCompanyData,
    saveOrUpdateCompany,
    updateFlagDel,
    deleteCompany
};

export default CompanyService;
