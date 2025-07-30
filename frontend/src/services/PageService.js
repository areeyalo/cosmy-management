import api from "./api";

const getPageByRoleName = async (role) => {
    return await api
        .get(`/api/page/list/role/${role}`)
        .then((response) => {
            return response.data;
        })
        .catch((error) => {
            console.log(error.response);
            return Promise.reject(error.response.data);
        });
};

const PageService = {
    getPageByRoleName
};

export default PageService;