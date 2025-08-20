import api from "./api";
const headers = {
  "Content-Type": "application/json",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "Origin, X-Requested-With, Content-Type, Accept",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS, PATCH, PUT, DELETE",
};

const findByCustomerId = async (pageNo, pageSize, search, startDate, endDate, filterId_group) => {
  return await api
    .get(`/api/trackstatus/trackStatus`, {
      params: { pageNo, pageSize, sortBy: 'orderDate,stepId_group', search, startDate, endDate, filterId_group },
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

const getStepIdGroup = async () => {
  const url = `/api/trackstatus/stepIdGroup`;
  try {
    const response = await api.get(url);
    return response.data;
  } catch (error) {
    console.error("Error fetching stepIdGroup:", error);
    throw error;
  }
}

const downloadQuotationReport = async (orderno) => {
  return await api.get(`/api/trackstatus/printQuotationReport/orderno/${orderno}`, {
    responseType: "blob",
  });
};

const downloadQuotationReportNoItem = async (orderno) => {
  return await api.get(`/api/trackstatus/printQuotationReportNoItem/orderno/${orderno}`, {
    responseType: "blob",
  });
};
const TrackStatusService = {
  findByCustomerId,
  getStepIdGroup,
  downloadQuotationReport,
  downloadQuotationReportNoItem
};

export default TrackStatusService;



