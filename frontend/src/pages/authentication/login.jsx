import React, { useEffect, useState } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  Checkbox,
  CssBaseline,
  FormControlLabel,
  Grid,
  Link,
  Paper,
  Stack,
  TextField,
  Typography,
  styled,
  useTheme,
  Modal,
  CardActionArea,
  CardContent
} from "@mui/material";
import LockOutlinedIcon from "@mui/icons-material/LockOutlined";
import Swal from "sweetalert2";
import backgroundImage from "../../assets/images/bg/bg_cosmy_backend.jpg";
import { useDispatch, useSelector } from "react-redux";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import PuffLoader from "react-spinners/PuffLoader";
import authendService from "../../services/AuthenService";
import EventBus from "../../common/EventBus";
import TokenService from "../../services/TokenService";
import AlertService from "../../services/AlertService";
import logoPath from "../../assets/images/logos/logo.png";
import { setEmpId } from "../../reducer/authSlice";

const LinkStyled = styled(Link)(() => ({
  height: "70px",
  width: "180px",
  overflow: "hidden",
  display: "block",
}));

function Copyright(props) {
  return (
    <Typography
      variant="body2"
      color="text.secondary"
      align="center"
      {...props}
    >
      {"Copyright © "}
      <Link color="inherit" href="https://wacoal.co.th">
        Thai Wacoal
      </Link>{" "}
      {new Date().getFullYear()}
      {"."}
    </Typography>
  );
}

const override = {
  display: "block",
  margin: "0 auto",
  position: "absolute",
  top: "50%",
  left: "50%",
};

const modalStyle = {
  position: "absolute",
  top: "50%",
  left: "50%",
  transform: "translate(-50%, -50%)",
  width: 400,
  bgcolor: "background.paper",
  borderRadius: "15px",
  boxShadow: 24,
  p: 4,
};

export default function LoginPage() {
  const dispatch = useDispatch();
  const error_message = sessionStorage.getItem("error_message");
  const [open1, setOpen1] = useState(false);
  const handleClose1 = () => setOpen1(false);
  const handleOpen1 = () => setOpen1(true);
  const [listRole, setListRole] =  useState([]);
  const accessToken = TokenService.getAccessToken();

  const empId = useSelector((state) => state.auth.empId);
  console.log(empId)

  useEffect(async () => {
    if(empId != null ){
      let result = await authendService.bypassAuth(empId);
      if(result){
      authendService.setUserDetail(result);
      localStorage.setItem("empId", result.empId); 
      localStorage.setItem("listBusName", JSON.stringify(result.listBusName));
      localStorage.setItem("twcRoleList", JSON.stringify(result.twcRoleList));
      setListRole(JSON.parse(localStorage.getItem("twcRoleList")));
      TokenService.setAccessToken(result.accessToken);
      let access_token = result.accessToken;
      if (access_token == null || access_token.length == 0) {
        dispatch(unLoading());
        Swal.fire({
          title: "Error!",
          text: "Username or Password is not corrected. Please try again.",
          icon: "error",
          confirmButtonText: "OK",
        }).then((result) => {
          if (result.isConfirmed) {
          }
        });
      } else {
        dispatch(unLoading());
        sessionStorage.removeItem("error_message");

       if (Array.isArray(result.twcRoleList) && result.twcRoleList.length > 1) {
        setListRole(result.twcRoleList); 
        handleOpen1(); 
      } else if (result.twcRoleList.length === 1) {
        const { role  } = result.twcRoleList[0];
        localStorage.setItem("role", role.roleName);
        localStorage.setItem("roleId", role.roleId);
        window.location.href = "order/trackstatus";
      }
      }
    }
  }      
  }, []);

  const handleSubmit = async (event) => {
    dispatch(showLoading());
    TokenService.removeUser();
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    let username = data.get("username");
    let password = data.get("password");

    if (username.length <= 0 || password.length <= 0) {
      dispatch(unLoading());
      AlertService.showMessageError("กรุณาใส่ Username/Password");
      return;
    }
    let result = await authendService
      .login(username, password)
      .catch((error) => {
        handleErrorResponse(error);
      });
    if (result) {
      authendService.setUserDetail(result);
      //TokenService.setUser(result.nameTh);
      localStorage.setItem("empId", result.empId); 
      localStorage.setItem("listBusName", JSON.stringify(result.listBusName));
      localStorage.setItem("twcRoleList", JSON.stringify(result.twcRoleList));
      setListRole(JSON.parse(localStorage.getItem("twcRoleList")));
      TokenService.setAccessToken(result.accessToken);
      let access_token = result.accessToken;
      if (access_token == null || access_token.length == 0) {
        dispatch(unLoading());
        Swal.fire({
          title: "Error!",
          text: "Username or Password is not corrected. Please try again.",
          icon: "error",
          confirmButtonText: "OK",
        }).then((result) => {
          if (result.isConfirmed) {
          }
        });
      } else {
        dispatch(unLoading());
        sessionStorage.removeItem("error_message");

       if (Array.isArray(result.twcRoleList) && result.twcRoleList.length > 1) {
        setListRole(result.twcRoleList); 
        handleOpen1(); 
      } else if (result.twcRoleList.length === 1) {
        const { role  } = result.twcRoleList[0];
        localStorage.setItem("role", role.roleName);
        localStorage.setItem("roleId", role.roleId);
        window.location.href = "order/trackstatus";
      }
      }
    }
  };
  function handleErrorResponse(error) {
    console.log(error);
    if (error.response) {
      const errorMessage = error.response.data.message;
      dispatch(unLoading());
      Swal.fire({
        title: "Error!",
        text: errorMessage,
        icon: "error",
        confirmButtonText: "OK",
      }).then((result) => {
        if (result.isConfirmed) {
        }
      });
    } else if (error.response.status === 401) {
      EventBus.dispatch("User Is Not Permission");
    } else if (error.response.status === 403) {
      EventBus.dispatch("logout");
    }
  }

  // useEffect(() => {
  //     if(accessToken != null){
  //         window.location.href = "/main";
  //     }
  // }, []);

  const handleSelectRole = (roleId, twcRoleName) => {
    localStorage.setItem("role", twcRoleName); 
    localStorage.setItem("roleId", roleId); 
    window.location.href = "order/trackstatus";
  }

  return (
    <Grid container component="main" sx={{ height: "100vh" }}>
      <CssBaseline />
      <Grid
        item
        xs={false}
        sm={4}
        md={7}
        sx={{
          backgroundImage: `url("${backgroundImage}")`,
          backgroundRepeat: "no-repeat",
          backgroundColor: (t) =>
            t.palette.mode === "light"
              ? t.palette.grey[50]
              : t.palette.grey[900],
          backgroundSize: "cover",
          backgroundPosition: "left",
        }}
      />

      <Grid item xs={12} sm={8} md={5} component={Paper} elevation={6} square>
        <Box
          sx={{
            my: 8,
            mx: 4,
            display: "flex",
            flexDirection: "column",
            padding: 9,
          }}
        >
          <Box sx={{ display: "flex", float: "left" }}>
            <img src={logoPath} alt="Logo" height="55px" />
          </Box>
          {/* <Avatar sx={{ m: 1, bgcolor: "secondary.main" }}>
            <LockOutlinedIcon />
          </Avatar>
          <Typography component="h1" variant="h5" sx={{ mt: 2 }}>
            กรุณาล็อคอิน
          </Typography> */}
          <Box
            component="form"
            noValidate
            onSubmit={handleSubmit}
            sx={{ mt: 1 }}
          >
            <TextField
              margin="normal"
              required
              fullWidth
              id="username"
              label="Username"
              name="username"
              autoComplete="username"
              variant="standard"
              autoFocus
            />
            <TextField
              margin="normal"
              required
              fullWidth
              name="password"
              label="Password"
              type="password"
              id="password"
              autoComplete="current-password"
              variant="standard"
            />
            <Button
              type="submit"
              fullWidth
              variant="contained"
              sx={{ mt: 3, mb: 2 }}
            >
              Log In
            </Button>
            <Copyright sx={{ mt: 5 }} />
            <br />
            <br /> <br />
            <Typography
              variant="body1"
              sx={{
                color: "red",
                textAlign: "center",
                justifyContent: "center",
                alignContent: "center",
              }}
            >
              {error_message}
            </Typography>
          </Box>
        </Box>
      </Grid>
        <Modal
        open={open1}
        onClose={handleClose1}
        aria-labelledby="modal-modal-title"
        aria-describedby="modal-modal-description"
      >
        <Box
          sx={{
            ...modalStyle,
            width: 600,
            maxHeight: '80vh',
            overflowY: 'auto',
            borderRadius: 2,
            boxShadow: 24,
            p: 4,
          }}
        >
          <Typography
            id="modal-modal-title"
            variant="h6"
            component="h2"
            sx={{ mb: 3, fontWeight: 'bold', color: '#003F51' }}
          >
            กรุณาเลือกสิทธิ์การเข้าใช้งาน
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
              gap: 2,
            }}
          >
            {listRole.map((roles, idx) => (
              <Card key={idx} sx={{ boxShadow: 3, borderRadius: 2 }}>
                <CardActionArea onClick={() => handleSelectRole(roles.role.roleId, roles.role.roleName)}>
                  <CardContent>
                    <Typography
                      variant="h6"
                      component="div"
                      sx={{ fontWeight: 'bold', color: '#003F51', textAlign: 'center' }}
                    >
                      {roles.role.roleName}
                    </Typography>
                  </CardContent>
                </CardActionArea>
              </Card>
            ))}
          </Box>
        </Box>
      </Modal>
    </Grid>
  );
}
