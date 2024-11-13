import React, { useEffect, useState } from "react";
import {
  Grid,
  Box,
  Button,
  Table,
  TableHead,
  TableRow,
  TableBody,
  Typography,
  TextField,
  Breadcrumbs,
  Link,
  TableContainer,
  Paper,
  Switch,
  Modal,
  FormGroup,
  InputLabel,
} from "@mui/material";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import AddCompany from "./AddCompany";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import CompanyData from "./CompanyData";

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

const StyledTableCell = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.head}`]: {
    fontWeight: "bold",
    backgroundColor: "#68939F",
    color: theme.palette.common.white,
    fontSize: "16px",
    borderBottom: "none",
  },
}));

const Company = () => {
  const [empId, setEmpId] = useState("");
  const [companyData, setCompanyData] = useState([]);
  const [companyName, setCompanyName] = useState("");
  const [companyDesc, setCompanyDesc] = useState("");
  const [companyCode, setCompanyCode] = useState("");
  const [customerSAP, setcustomerSAP] = useState("");
  const [flagDel, setFlagDel] = useState(0);

  const [open, setOpen] = useState(false);
  const [openEditMain, setOpenEditMain] = useState(false);
  const [openMain, setOpenMain] = useState(false);
  const handleCloseMain = () => setOpenMain(false);
  const handleClose = () => setOpen(false);
  const dispatch = useDispatch();
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setEmpId(localStorage.getItem("empId"));
  }, []);

  useEffect(() => {
    getCompanyData();
  }, []);

  const getCompanyData = async () => {
    dispatch(showLoading());
    let result = await CompanyService.getCompanyData().catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });
    console.log(result);
    setCompanyData(result);
    dispatch(unLoading());
  };

  const handleSaveNewCompany = async () => {
    setIsSubmitted(true);

    if (!companyName || !companyDesc) {
      AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
      return;
    }

    let datas = {
      companyName: companyName,
      companyDesc: companyDesc,
      companyCode: companyCode,
      customerSAP: customerSAP,
      flagDel: flagDel,
    };
    dispatch(showLoading());
    let result = await CompanyService.saveOrUpdateCompany(datas, empId).catch(
      (error) => {
        AlertService.showMessageError(error.message);
        return;
      }
    );
    if (result) {
      handleClose();
      AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
      window.location.reload();
    }
    dispatch(unLoading());
  };
console.log(companyData);
  return (
    <Grid
      container
      lg={12}
      md={12}
      sm={12}
      xs={12}
      sx={{ marginTop: "2rem" }}
      alignItems="center"
      justifyContent="center"
      backgroundColor="#f5f5f5"
    >
      <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "primary.main", padding: "1rem" }}
        >
          <Link underline="hover" color="inherit" href="#">
            Company
          </Link>
          <Typography color="primary.main">Companys</Typography>
        </Breadcrumbs>
        <AddCompany />
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "1rem" }}
        >
          <Typography
            color="#2A3547"
            fontWeight={600}
            sx={{
              fontSize: "18px",
              marginLeft: "1rem",
              paddingBottom: "1rem",
              marginTop: "1rem",
            }}
          >
            Manage Parent Companys
          </Typography>
          <Typography
            variant="subtitle"
            sx={{
              marginLeft: "1rem",
              paddingBottom: "1rem",
              marginTop: "1rem",
              color: "#9b9b9b",
            }}
          >
            จัดการข้อมูลบริษัทหลัก
          </Typography>
          <br></br> <br></br>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <StyledTableCell></StyledTableCell>
                <StyledTableCell align="center">#</StyledTableCell>
                <StyledTableCell align="center">ชื่อบริษัท</StyledTableCell>
                <StyledTableCell align="center">
                  รายละเอียดบริษัท
                </StyledTableCell>
                {/*<StyledTableCell align="center">รหัสบริษัท</StyledTableCell>*/}
                <StyledTableCell align="center">รายละเอียดที่อยู่บริษัท</StyledTableCell>
                <StyledTableCell align="center">Customer SAP</StyledTableCell>
                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                <StyledTableCell align="center">ลบ</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {companyData.map((row, index) => {
                return <CompanyData data={row} index={index} />
              })}
            </TableBody>
          </Table>
        </TableContainer>
        
      </Grid>
    </Grid>
  );
};

export default Company;




// //อันดั้งเดิม
// import React, { useEffect, useState } from "react";
// import {
//   Grid,
//   Box,
//   Button,
//   Table,
//   TableHead,
//   TableRow,
//   TableBody,
//   Typography,
//   TextField,
//   Breadcrumbs,
//   Link,
//   TableContainer,
//   Paper,
//   Switch,
//   Modal,
//   FormGroup,
//   InputLabel,
// } from "@mui/material";
// import { showLoading, unLoading } from "../../redux/action/loadingAction";
// import { useDispatch } from "react-redux";
// import CompanyService from "../../services/CompanyService";
// import AlertService from "../../services/AlertService";
// import AddCompany from "./AddCompany";
// import { styled } from "@mui/material/styles";
// import TableCell, { tableCellClasses } from "@mui/material/TableCell";
// import CompanyData from "./CompanyData";

// const modalStyle = {
//   position: "absolute",
//   top: "50%",
//   left: "50%",
//   transform: "translate(-50%, -50%)",
//   width: 400,
//   bgcolor: "background.paper",
//   borderRadius: "15px",
//   boxShadow: 24,
//   p: 4,
// };

// const StyledTableCell = styled(TableCell)(({ theme }) => ({
//   [`&.${tableCellClasses.head}`]: {
//     fontWeight: "bold",
//     backgroundColor: "#68939F",
//     color: theme.palette.common.white,
//     fontSize: "16px",
//     borderBottom: "none",
//   },
// }));

// const Company = () => {
//   const [empId, setEmpId] = useState("");
//   const [companyData, setCompanyData] = useState([]);
//   const [companyName, setCompanyName] = useState("");
//   const [companyDesc, setCompanyDesc] = useState("");
//   const [companyCode, setCompanyCode] = useState("");
//   const [flagDel, setFlagDel] = useState(0);

//   const [open, setOpen] = useState(false);
//   const handleClose = () => setOpen(false);
//   const dispatch = useDispatch();
//   const [isSubmitted, setIsSubmitted] = useState(false);

//   useEffect(() => {
//     setEmpId(localStorage.getItem("empId"));
//   }, []);

//   useEffect(() => {
//     getCompanyData();
//   }, []);

//   const getCompanyData = async () => {
//     dispatch(showLoading());
//     let result = await CompanyService.getCompanyData().catch((error) => {
//       if (error) {
//         AlertService.showMessageError(error.message);
//         return;
//       }
//     });
//     console.log(result);
//     setCompanyData(result);
//     dispatch(unLoading());
//   };

//   const handleSaveNewCompany = async () => {
//     setIsSubmitted(true);

//     if (!companyName || !companyDesc) {
//       AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
//       return;
//     }

//     let datas = {
//       companyName: companyName,
//       companyDesc: companyDesc,
//       companyCode: companyCode,
//       flagDel: flagDel,
//     };
//     dispatch(showLoading());
//     let result = await CompanyService.saveOrUpdateCompany(datas, empId).catch(
//       (error) => {
//         AlertService.showMessageError(error.message);
//         return;
//       }
//     );
//     if (result) {
//       handleClose();
//       AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
//       window.location.reload();
//     }
//     dispatch(unLoading());
//   };

//   return (
//     <Grid
//       container
//       lg={12}
//       md={12}
//       sm={12}
//       xs={12}
//       sx={{ marginTop: "2rem" }}
//       alignItems="center"
//       justifyContent="center"
//       backgroundColor="#f5f5f5"
//     >
//       <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
//         <Breadcrumbs
//           aria-label="breadcrumb"
//           sx={{ color: "primary.main", padding: "1rem" }}
//         >
//           <Link underline="hover" color="inherit" href="#">
//             Company
//           </Link>
//           <Typography color="primary.main">Companys</Typography>
//         </Breadcrumbs>
//         <AddCompany />
//         <TableContainer
//           component={Paper}
//           elevation={1}
//           sx={{ padding: "1rem", marginTop: "1rem" }}
//         >
//           <Typography
//             color="#2A3547"
//             fontWeight={600}
//             sx={{
//               fontSize: "18px",
//               marginLeft: "1rem",
//               paddingBottom: "1rem",
//               marginTop: "1rem",
//             }}
//           >
//             Manage Parent Companys
//           </Typography>
//           <Typography
//             variant="subtitle"
//             sx={{
//               marginLeft: "1rem",
//               paddingBottom: "1rem",
//               marginTop: "1rem",
//               color: "#9b9b9b",
//             }}
//           >
//             จัดการข้อมูลบริษัทหลัก
//           </Typography>
//           <br></br> <br></br>
//           <Table aria-label="simple table">
//             <TableHead>
//               <TableRow>
//                 <StyledTableCell></StyledTableCell>
//                 <StyledTableCell align="center">#</StyledTableCell>
//                 <StyledTableCell align="center">ชื่อบริษัท</StyledTableCell>
//                 <StyledTableCell align="center">
//                   รายละเอียดบริษัท
//                 </StyledTableCell>
//                 <StyledTableCell align="center">รหัสบริษัท</StyledTableCell>
//                 <StyledTableCell align="center">แก้ไข</StyledTableCell>
//                 <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
//                 <StyledTableCell align="center">ลบ</StyledTableCell>
//               </TableRow>
//             </TableHead>
//             <TableBody>
//               {companyData.map((row, index) => {
//                 return <CompanyData data={row} index={index} />;
//               })}
//             </TableBody>
//           </Table>
//         </TableContainer>
//         <Modal
//           open={open}
//           onClose={handleClose}
//           aria-labelledby="modal-modal-title"
//           aria-describedby="modal-modal-description"
//         >
//           <Box sx={modalStyle}>
//             <Typography id="modal-modal-title" variant="h6" component="h2">
//               แก้ไขข้อมูลบริษัท
//             </Typography>
//             <br />
//             <TextField
//               margin="normal"
//               id="companyName"
//               label="ชื่อบริษัท"
//               name="companyName"
//               autoComplete="companyName"
//               variant="standard"
//               fullWidth
//               required
//               error={isSubmitted && !companyName}
//               helperText={
//                 isSubmitted && !companyName ? "กรุณากรอกชื่อบริษัท" : ""
//               }
//               value={companyName}
//               onChange={(e) => setCompanyName(e.target.value)}
//             />
//             <br />
//             <TextField
//               margin="normal"
//               id="companyDesc"
//               label="รายละเอียดบริษัท"
//               name="companyDesc"
//               autoComplete="companyDesc"
//               variant="standard"
//               fullWidth
//               required
//               error={isSubmitted && !companyDesc}
//               helperText={
//                 isSubmitted && !companyDesc ? "กรุณากรอกรายละเอียดบริษัท" : ""
//               }
//               value={companyDesc}
//               onChange={(e) => setCompanyDesc(e.target.value)}
//             />
//             <TextField
//               margin="normal"
//               id="companyCode"
//               label="รหัสบริษัท"
//               name="companyCode"
//               autoComplete="companyCode"
//               variant="standard"
//               fullWidth
//               value={companyCode}
//               onChange={(e) => setCompanyCode(e.target.value)}
//               disabled
//             />
//             <br />
//             <br />
//             <FormGroup>
//               <InputLabel
//                 id="label-select-role"
//                 variant="subtitle1"
//                 sx={{ color: "#5757ce" }}
//               >
//                 เปิดการใช้งาน
//               </InputLabel>
//               <Switch
//                 defaultChecked={flagDel == 0 ? true : false}
//                 inputProps={{ "aria-label": "controlled" }}
//                 color="primary"
//                 onChange={(e) => setFlagDel(e.target.checked ? 0 : 1)}
//               />
//             </FormGroup>
//             <br />
//             <Button
//               variant="contained"
//               sx={{ float: "right" }}
//               onClick={handleSaveNewCompany}
//             >
//               Save
//             </Button>
//           </Box>
//         </Modal>
//       </Grid>
//     </Grid>
//   );
// };

// export default Company;
