import axios from "axios";
const baseURL = process.env.REACT_APP_BASE_URL;
const headers = {
    "Content-Type": "application/json",
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
        "Origin, X-Requested-With, Content-Type, Accept",
    "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const getUnitData = async (pageNo, pageSize, search) => {
    return await axios
        .get(`${baseURL}/api/unit/list`, {
            params: { pageNo, pageSize, sortBy: 'sort', search },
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


const getUnitAllData = async () => {
    return await axios
        .get(`${baseURL}/api/unit/list/all`, { headers: headers })
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const UnitService = {
    getUnitData,
    getUnitAllData
};

export default UnitService;
