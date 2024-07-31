import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    Typography,
    TextField,
    Breadcrumbs,
    Link,
    TableContainer,
    Paper,
    IconButton,
    Switch,
    Modal,
    FormGroup,
    InputLabel
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import Swal from "sweetalert2";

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

const Company = () => {
    const [empId, setEmpId] = useState("");
    const [companyData, setCompanyData] = useState([]);
    const [companyName, setCompanyName] = useState('');
    const [companyDesc, setCompanyDesc] = useState('');
    const [companyCode, setCompanyCode] = useState('');
    const [flagDel, setFlagDel] = useState(0);

    const [open, setOpen] = useState(false);
    const handleOpen = (com) => setOpen(true);
    const handleClose = () => setOpen(false);
    const dispatch = useDispatch();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getCompanyData();
    }, []);
    
    const getCompanyData = async () => {
        let result = await CompanyService.getCompanyData(localStorage.getItem("empId")).catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setCompanyData(result);
    };

    const handleSaveNewCompany = async () => {
        let datas = {
            companyName: companyName,
            companyDesc: companyDesc,
            companyCode: companyCode,
            flagDel: flagDel
        };
        let result = await CompanyService.saveOrUpdateCompany(datas,empId).catch((error) => {
            AlertService.showMessageError(error.message);
            return;
        });
        if (result) {
            handleClose();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
        }
    }

    const handleEditUser = (com) => {
        console.log(com);
        setCompanyName(com.companyName);
        setCompanyDesc(com.companyDesc);
        setCompanyCode(com.companyCode);
        setFlagDel(com.flagDel);
        dispatch(showLoading());
        handleOpen();
        dispatch(unLoading());
    };

    const handleCancelCompany = async (company, checked) => {
        const flagDel = checked ? "0" : "1";
        const data = {
            companyCode: company.companyCode,
            flagDel: flagDel,
        };
        let result = await CompanyService.updateFlagDel(data,empId).catch(
            (error) => {
                AlertService.showMessageError(error.message);
                return;
            }
        );
        if (result === "success") {
            if (flagDel === "1") {
                AlertService.showMessageSuccess("ปิดการใช้งานเรียบร้อยแล้ว");
            } else {
                AlertService.showMessageSuccess("เปิดการใช้งานเรียบร้อยแล้ว");
            }
        }
    };

    const handleDeleteUser = async (com) => {
        Swal.fire({
            icon: "question",
            title: "คุณแน่ใจใช่หรือไม่?",
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${com.companyName} (${com.companyCode}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                console.log(empId)
                let result = await CompanyService.deleteCompany(com.companyCode,empId).catch(
                    (error) => {
                        AlertService.showMessageErrorAPI(error);
                        return;
                    }
                );
                if (result === "success") {
                    AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
                }
            }
        });
    };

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
        >
            <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
                <Breadcrumbs
                    aria-label="breadcrumb"
                    sx={{ color: "white", padding: "1rem" }}
                >
                    <Link underline="hover" color="inherit" href="#">
                        Company
                    </Link>
                    <Typography color="white">Companys</Typography>
                </Breadcrumbs>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ padding: "1rem", marginTop: "4rem" }}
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
                        Add Company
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
                        เพิ่มข้อมูลบริษัท
                    </Typography>
                    <Grid container spacing={2} mt={3}>
                        <Grid item xs={4} md={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="companyName"
                                    label="ชื่อบริษัท"
                                    name="companyName"
                                    autoComplete="companyName"
                                    variant="standard"
                                    fullWidth
                                    value={companyName}
                                    onChange={(e) => setCompanyName(e.target.value)}
                                />
                            </Box>
                        </Grid>
                        <Grid item xs={4} md={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="companyDesc"
                                    label="รายละเอียดบริษัท"
                                    name="companyDesc"
                                    autoComplete="companyDesc"
                                    variant="standard"
                                    fullWidth
                                    value={companyDesc}
                                    onChange={(e) => setCompanyDesc(e.target.value)}
                                />
                            </Box>
                        </Grid>

                        <Grid item xs={4}>
                            <Box p={2} component="form">
                                <TextField
                                    margin="normal"
                                    id="companyCode"
                                    label="รหัสบริษัท"
                                    name="companyCode"
                                    autoComplete="companyCode"
                                    variant="standard"
                                    fullWidth
                                    value={companyCode}
                                    onChange={(e) => setCompanyCode(e.target.value)}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                    <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
                        <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }} onClick={handleSaveNewCompany}>
                            Save
                        </Button>
                    </Box>
                </TableContainer>
                <TableContainer
                    component={Paper}
                    elevation={1}
                    sx={{ padding: "1rem", marginTop: "4rem" }}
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
                        Manage Companys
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
                        จัดการข้อมูลบริษัท
                    </Typography>
                    <br></br> <br></br>
                    <Table aria-label="simple table">
                        <TableHead>
                            <TableRow>
                                <TableCell align="center">#</TableCell>
                                <TableCell align="center">ชื่อบริษัท</TableCell>
                                <TableCell align="center">รายละเอียดบริษัท</TableCell>
                                <TableCell align="center">รหัสบริษัท</TableCell>
                                <TableCell align="center">แก้ไข</TableCell>
                                <TableCell align="center">เปิดการใช้งาน</TableCell>
                                <TableCell align="center">ลบ</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {companyData.map((com) => (
                                <TableRow
                                    key={com.companyId}
                                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                                >
                                    <TableCell align="center">{com.companyId}</TableCell>
                                    <TableCell align="center">
                                        {com.companyName}
                                    </TableCell>
                                    <TableCell align="center">{com.companyDesc}</TableCell>
                                    <TableCell align="center">{com.companyCode}</TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            aria-label="edit"
                                            color="secondary"
                                            onClick={() => handleEditUser(com)}
                                        >
                                            <EditIcon />
                                        </IconButton>
                                    </TableCell>
                                    <TableCell align="center">
                                        <Switch
                                            defaultChecked={com.flagDel == 0 ? true : false}
                                            inputProps={{ "aria-label": "controlled" }}
                                            color="primary"
                                            onChange={(e) => handleCancelCompany(com, e.target.checked)}
                                        />
                                    </TableCell>
                                    <TableCell align="center">
                                        <IconButton
                                            aria-label="delete"
                                            color="error"
                                            onClick={() => handleDeleteUser(com)}
                                        >
                                            <DeleteIcon />
                                        </IconButton>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <Modal
                    open={open}
                    onClose={handleClose}
                    aria-labelledby="modal-modal-title"
                    aria-describedby="modal-modal-description"
                >
                    <Box sx={modalStyle}>
                        <Typography id="modal-modal-title" variant="h6" component="h2">
                            แก้ไขข้อมูลบริษัท
                        </Typography>
                        <br />
                        <TextField
                            margin="normal"
                            id="companyName"
                            label="ชื่อบริษัท"
                            name="companyName"
                            autoComplete="companyName"
                            variant="standard"
                            fullWidth
                            value={companyName}
                            onChange={(e) => setCompanyName(e.target.value)}
                        />
                        <br />
                        <TextField
                            margin="normal"
                            id="companyDesc"
                            label="รายละเอียดบริษัท"
                            name="companyDesc"
                            autoComplete="companyDesc"
                            variant="standard"
                            fullWidth
                            value={companyDesc}
                            onChange={(e) => setCompanyDesc(e.target.value)}
                        />
                        <TextField
                            margin="normal"
                            id="companyCode"
                            label="รหัสบริษัท"
                            name="companyCode"
                            autoComplete="companyCode"
                            variant="standard"
                            fullWidth
                            value={companyCode}
                            onChange={(e) => setCompanyCode(e.target.value)}
                            disabled
                        />
                        <br /><br />
                        <FormGroup>
                            <InputLabel
                                id="label-select-role"
                                variant="subtitle1"
                                sx={{ color: "#5757ce" }}
                            >
                                เปิดการใช้งาน
                            </InputLabel>
                            <Switch
                                defaultChecked={flagDel == 0 ? true : false}
                                inputProps={{ "aria-label": "controlled" }}
                                color="primary"
                                onChange={(e) => setFlagDel(e.target.checked ? 0 : 1)}
                            />
                        </FormGroup>
                        <br />
                        <Button
                            variant="contained"
                            sx={{ float: "right" }}
                            onClick={handleSaveNewCompany}
                        >
                            Save
                        </Button>
                    </Box>
                </Modal>
            </Grid>
        </Grid>
    )
}

export default Company;