const setUser = (user) => {
  localStorage.setItem("user", JSON.stringify(user));
  if (user.accessToken) {
    localStorage.setItem("accessToken", user.accessToken);
  }
};

const getUser = () => {
  const userStr = localStorage.getItem("user");
  if (!userStr) return null;
  try {
    return JSON.parse(userStr);
  } catch {
    return null;
  }
};

const getAccessToken = () => {
  const accessToken = localStorage.getItem("accessToken");
  if (accessToken) return accessToken;
  console.log(accessToken)

  const user = getUser();
  console.log("User from storage:", user);
  return user?.accessToken || null;
};

const setAccessToken = (accessToken) => {
  localStorage.setItem("accessToken", accessToken);
};

const removeUser = () => {
  localStorage.removeItem("user");
  localStorage.removeItem("accessToken");
};

const clearLocalStorage = () => {
  localStorage.clear();
};


const TokenService = {
  setUser,
  getUser,
  getAccessToken,
  setAccessToken,
  removeUser,
  clearLocalStorage, 
};

export default TokenService;
