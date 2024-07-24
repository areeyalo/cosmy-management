//Set User
const setUser = (user) => {
    localStorage.setItem("user", JSON.stringify(user));
  };
  
  const getAccessToken = () => {
    let accesToken =
      localStorage.getItem("accessToken") == null
        ? ""
        : localStorage.getItem("accessToken");
    return accesToken;
  };
  const setAccessToken = (accessToken) => {
    localStorage.setItem("accessToken", accessToken);
  };
  const removeAccessToken = () => {
    localStorage.removeItem("accessToken");
  };
  const clearLocalStorage = () => {
    localStorage.clear();
  };
  const TokenService = {
    setUser,
    getAccessToken,
    setAccessToken,
    clearLocalStorage,
    removeAccessToken,
  };
  
  export default TokenService;
  