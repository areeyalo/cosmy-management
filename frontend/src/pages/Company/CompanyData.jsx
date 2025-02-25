import React, { useEffect, useState } from "react";
import {
    Box,
    Button,
    Table,
    TableHead,
    TableRow,
    TableBody,
    Typography,
    TextField,
    IconButton,
    Switch,
    Modal,
    Collapse,
    Alert
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import Swal from "sweetalert2";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";

const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#87aeb9',
        color: theme.palette.common.white,
        fontSize: "16px",
        borderBottom: 'none',
    },
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: '#f7f7f7',
        fontSize: "14px",
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));

const StyledTableCell2 = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.body}`]: {
        fontWeight: "bold",
        backgroundColor: '#f7f7f7',
        borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
    },
}));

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

const CompanyData = (props) => {
    const [empId, setEmpId] = useState("");
    const [companyData, setCompanyData] = useState([]);
    const [companyName, setCompanyName] = useState('');
    const [companyDesc, setCompanyDesc] = useState('');
    const [companyCode, setCompanyCode] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const row = props.data;

    const [open, setOpen] = useState(false);
    const [open2, setOpen2] = useState(false);
    const handleOpen = () => setOpen2(true);
    const handleClose = () => setOpen2(false);
    const dispatch = useDispatch();
    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getCompanyData();
    }, []);

    const getCompanyData = async () => {
        let result = await CompanyService.getCompanyData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setCompanyData(result.parentCompany);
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
            flagDel: flagDel
        };
        dispatch(showLoading());
        let result = await CompanyService.saveOrUpdateCompany(datas, empId).catch((error) => {
            AlertService.showMessageError(error.message);
            return;
        });
        if (result) {
            handleClose();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            window.location.reload();
        }
        dispatch(unLoading());
    }

    const handleEditUser = (com) => {
        dispatch(showLoading());
        setCompanyName(com.companyName);
        setCompanyDesc(com.companyDesc);
        setCompanyCode(com.companyCode);
        setFlagDel(com.flagDel);
        handleOpen();
        dispatch(unLoading());
    };

    const handleCancelCompany = async (company, checked) => {
        const flagDel = checked ? "0" : "1";
        const data = {
            companyCode: company.companyCode,
            flagDel: flagDel,
        };
        dispatch(showLoading());
        let result = await CompanyService.updateFlagDel(data, empId).catch(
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
        dispatch(unLoading());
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
                dispatch(showLoading());
                let result = await CompanyService.deleteCompany(com.companyCode, empId).catch(
                    (error) => {
                        AlertService.showMessageErrorAPI(error);
                        return;
                    }
                );
                if (result === "success") {
                    AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
                }
            }
            dispatch(unLoading());
        });
    };

    return (
        <React.Fragment>
            <TableRow key={props.index} sx={{ "& > *": { borderBottom: "unset" } }}>
                <StyledTableCell2>
                    <IconButton
                        aria-label="expand row"
                        size="small"
                        onClick={() => setOpen(!open)}
                    >
                        {open ? (
                            <KeyboardArrowDownIcon color="secondary" />
                        ) : (
                            <ChevronRightIcon color="secondary" />
                        )}
                    </IconButton>
                </StyledTableCell2>
                <StyledTableCell2 align="center">{props.index + 1}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.companyName}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.companyDesc}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.companyCode}</StyledTableCell2>
                <StyledTableCell2 align="center">
                    <IconButton
                        aria-label="edit"
                        color="secondary"
                        onClick={() => handleEditUser(row)}
                    >
                        <EditIcon />
                    </IconButton>
                </StyledTableCell2>
                <StyledTableCell2 align="center">
                    <Switch
                        defaultChecked={row.flagDel == 0 ? true : false}
                        inputProps={{ "aria-label": "controlled" }}
                        color="primary"
                        onChange={(e) => handleCancelCompany(row, e.target.checked)}
                    /></StyledTableCell2>
                <StyledTableCell2 align="center">
                    <IconButton
                        aria-label="delete"
                        color="error"
                        onClick={() => handleDeleteUser(row)}
                    >
                        <DeleteIcon />
                    </IconButton></StyledTableCell2>
            </TableRow>
            <TableRow>
                <TableCell
                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                    colSpan={8}
                >
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 1 ,mt: 2}}>
                            <Typography variant="h6" fontWeight={600} color="#2A3547">Manage Subsidiary Company</Typography>
                            <Typography variant="h7"  color="#9b9b9b">จัดการข้อมูลบริษัทย่อย</Typography>
                            <Table aria-label="simple table" sx={{ mt: 2 }}>
                                <TableHead>
                                    <TableRow>
                                        <StyledTableCell align="center">#</StyledTableCell>
                                        <StyledTableCell align="center">ชื่อบริษัท</StyledTableCell>
                                        <StyledTableCell align="center">รายละเอียดบริษัท</StyledTableCell>
                                        <StyledTableCell align="center">รหัสบริษัท</StyledTableCell>
                                        <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                        <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                                        <StyledTableCell align="center">ลบ</StyledTableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {row.subsidiaryCompany && row.subsidiaryCompany.length > 0 ? (
                                        row.subsidiaryCompany.map((com, idx) => (
                                            <TableRow
                                                key={com.companyId}
                                                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                                            >
                                                <StyledTableCell align="center">{idx + 1}</StyledTableCell>
                                                <StyledTableCell align="center">
                                                    {com.companyName}
                                                </StyledTableCell>
                                                <StyledTableCell align="center">{com.companyDesc}</StyledTableCell>
                                                <StyledTableCell align="center">{com.companyCode}</StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <IconButton
                                                        aria-label="edit"
                                                        color="secondary"
                                                        onClick={() => handleEditUser(com)}
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <Switch
                                                        defaultChecked={com.flagDel == 0 ? true : false}
                                                        inputProps={{ "aria-label": "controlled" }}
                                                        color="primary"
                                                        onChange={(e) => handleCancelCompany(com, e.target.checked)}
                                                    />
                                                </StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <IconButton
                                                        aria-label="delete"
                                                        color="error"
                                                        onClick={() => handleDeleteUser(com)}
                                                    >
                                                        <DeleteIcon />
                                                    </IconButton>
                                                </StyledTableCell>
                                            </TableRow>
                                        ))
                                    ) : (
                                        <TableRow>
                                            <StyledTableCell colSpan={9} align="center">
                                                <Alert severity="warning">
                                                    Subsidiary company Not Found.
                                                </Alert>
                                            </StyledTableCell>
                                        </TableRow>
                                    )}
                                </TableBody>
                            </Table>
                        </Box>
                    </Collapse>
                </TableCell>
            </TableRow>
            <Modal
                open={open2}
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
                        required
                        error={isSubmitted && !companyName}
                        helperText={isSubmitted && !companyName ? "กรุณากรอกชื่อบริษัท" : ""}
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
                        required
                        error={isSubmitted && !companyDesc}
                        helperText={isSubmitted && !companyDesc ? "กรุณากรอกรายละเอียดบริษัท" : ""}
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
                    <Button
                        variant="contained"
                        sx={{ float: "right" }}
                        onClick={handleSaveNewCompany}
                    >
                        Save
                    </Button>
                </Box>
            </Modal>
        </React.Fragment>
    )
}

export default CompanyData;