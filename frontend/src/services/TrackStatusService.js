import axios from 'axios';
const baseURL = process.env.REACT_APP_BASE_URL;

const findByCustomerId = async (custId) => {
    const url = `${baseURL}/api/trackstatus?customerId=${custId}`; 
    console.log("API URL:", url);  

    try {
        const response = await axios.get(url);
        return response.data;
    } catch (error) {
        console.error("Error fetching track status:", error);
        throw error;
    }

    
}

const TrackStatusService = {
    findByCustomerId
};

export default TrackStatusService;



// import axios from 'axios';
// const baseURL = process.env.REACT_APP_BASE_URL;

// const findByCustomerId = async (pageable, search, custId, companyCode) => {
//     const url = `${baseURL}/api/trackstatus?customerId=${custId}&pageable=${pageable}&search=${search}&companyCode=${companyCode}`; 
//     console.log("API URL:", url);  

//     try {
//         const response = await axios.get(url);
//         return response.data;
//     } catch (error) {
//         console.error("Error fetching track status:", error);
//         throw error;
//     }

    
// }

// const TrackStatusService = {
//     findByCustomerId
// };

// export default TrackStatusService;



