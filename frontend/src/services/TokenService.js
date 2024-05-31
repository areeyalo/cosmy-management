//Set User
const setUser = (user) => {
    localStorage.setItem("user", JSON.stringify(user));
};

const TokenService = {
    setUser
}

export default TokenService;