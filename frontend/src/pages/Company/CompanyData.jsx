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
import PlaceIcon from '@mui/icons-material/Place';
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import Swal from "sweetalert2";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import ShippingAddressService from "../../services/ShippingAddressService";


const StyledTableCell = styled(TableCell)(({ theme }) => ({
    [`&.${tableCellClasses.head}`]: {
        fontWeight: "bold",
        backgroundColor: '#A1A1A1',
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
    const [parentCompany, setParentCompany] = useState('');
    const [companyName, setCompanyName] = useState('');
    const [companyDesc, setCompanyDesc] = useState('');

    const [customerSAP, setCustomerSAP] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const row = props.data;

    const [shippingAddressData, setShippingAddressData] = useState([]);

    const [companyId, setCompanyId] = useState('');
    const [shipNo, setShipNo] = useState('');
    const [shipPhone, setShipPhone] = useState('');
    const [shipAddress, setShipAddress] = useState('');
    const [shipDistrict, setShipDistrict] = useState('');
    const [shipProvince, setShipProvince] = useState('');
    const [shipPostcode, setShipPostcode] = useState('');

    const [companySub, setCompanySub] = useState({});

    const [open, setOpen] = useState(false);

    const [open1, setOpen1] = useState(false);
    const [openSub, setOpenSub] = useState(false);
    const handleOpenSub = () => setOpenSub(true);
    const handleCloseSub = () => setOpenSub(false);
    const [openMain, setOpenMain] = useState(false);
    const handleOpenMain = () => setOpenMain(true);
    const handleCloseMain = () => setOpenMain(false);
    const handleOpen1 = () => setOpen1(true);
    const handleClose1 = () => setOpen1(false);
    const dispatch = useDispatch();
    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getCompanyData();
        getShippingAddressData();
    }, []);


    const getShippingAddressData = async () => {
        let resultShip = await ShippingAddressService.getShippingData().catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        setShippingAddressData(resultShip.shipNo);
    }

    const getCompanyData = async () => {
        let resultCom = await CompanyService.getCompanyData().catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        setCompanyData(resultCom.parentCompany);
    };

    const handleUpdateCompany = async () => {
        setIsSubmitted(true);

        if (!companyName || !companyDesc || !customerSAP || !shipPhone || !shipAddress || !shipDistrict || !shipProvince || !shipPostcode) {
            handleCloseMain();
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        let datas1 = {
            companyId: companyId,
            companyName: companyName,
            companyDesc: companyDesc,
            customerSAP: customerSAP,
            parentCompany: parentCompany,
            flagDel: flagDel,

        };

        let result1 =
            await CompanyService.saveOrUpdateCompany(datas1, empId).catch((error) => {

                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
                return;
            });

        let datas2 = {

            shipPhone: shipPhone,
            shipAddress: shipAddress,
            shipDistrict: shipDistrict,
            shipProvince: shipProvince,
            shipPostcode: shipPostcode,
            shipNo: shipNo,
            companyId: result1.companyId,
        };

        datas2.companyId = result1.companyId;


        let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId).catch((error) => {

            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
            return;
        });

        if (result1 && result2) {
            handleCloseMain();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จ");
            window.location.reload();
        }
    };

    const handleViewShip = (com) => {
        dispatch(showLoading());

        setCompanyId(com.companyId);

        setShipNo(com.shippingAddress.shipNo);
        setShipAddress(com.shippingAddress.shipAddress);
        setShipDistrict(com.shippingAddress.shipDistrict);
        setShipProvince(com.shippingAddress.shipProvince);
        setShipPostcode(com.shippingAddress.shipPostcode);
        setShipPhone(com.shippingAddress.shipPhone);
        handleOpen1();
        dispatch(unLoading());

    };

    const handleEditUser = (com) => {

        dispatch(showLoading());
        setCompanyName(com.companyName);
        setCompanyDesc(com.companyDesc);
        setFlagDel(com.flagDel);
        setCompanyId(com.companyId);
        setCustomerSAP(com.customerSAP);
        setParentCompany(com.parentCompany);

        setShipNo(com.shippingAddress.shipNo);
        setShipAddress(com.shippingAddress.shipAddress);
        setShipDistrict(com.shippingAddress.shipDistrict);
        setShipProvince(com.shippingAddress.shipProvince);
        setShipPostcode(com.shippingAddress.shipPostcode);
        setShipPhone(com.shippingAddress.shipPhone);
        handleOpenMain();
        dispatch(unLoading());

    };

    const handleEditUser2 = (com2) => {
        dispatch(showLoading());
        setCompanySub(com2);

        handleOpenSub();
        dispatch(unLoading());

    };

    const saveCompanySub = async () => {

        setIsSubmitted(true);

        if (!companySub.companyName || !companySub.companyDesc || !companySub.customerSAP) {
            handleCloseSub();
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        dispatch(showLoading());

        let dataSub = {
            companyId: companySub.companyId,
            companyName: companySub.companyName,
            companyDesc: companySub.companyDesc,
            flagDel: companySub.flagDel,
            parentCompany: companySub.parentCompany,
            customerSAP: companySub.customerSAP,

        };

        let result =
            await CompanyService.saveOrUpdateCompany(dataSub, empId).catch((error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            });

        handleCloseSub();
        AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จ");
        window.location.reload();

    }

    const handleCancelCompany = async (company, checked) => {
        const flagDel = checked ? "0" : "1";
        const data = {

            companyId: company.companyId,
            flagDel: flagDel,
        };
        dispatch(showLoading());
        let result = await CompanyService.updateFlagDel(data, empId).catch(
            (error) => {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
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
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${com.companyName} (${com.customerSAP}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {

                dispatch(showLoading());
                let result1 = await CompanyService.deleteCompany(com.companyId, empId).catch(
                    (error) => {
                        if (error?.status === 401) {
                            return null;
                        } else {
                            AlertService.showMessageErrorAPI(error.message);
                            return null;
                        }
                    }
                );
                let result2 = await ShippingAddressService.deleteShipping(com.companyId, empId).catch(
                    (error) => {
                        if (error?.status === 401) {
                            return null;
                        } else {
                            AlertService.showMessageErrorAPI(error.message);
                            return null;
                        }
                    }
                );
                if (result1 && result2 === "success") {
                    AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
                }
            }
            dispatch(unLoading());
            window.location.reload();
        });
    };

    const removeSpecialCharacters = (value) => {
        return value.replace(/[^a-zA-Z0-9ก-๙\s]/g, "");
    };

    const formatPhoneNumber = (value) => {
        return value.replace(/[^0-9-]/g, "");
    };

    const formatPostCode = (value) => {
        return value.replace(/[^0-9]/g, "");
    }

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
                <StyledTableCell2 align="center"> <IconButton
                    aria-label="viewship"
                    color="secondary"
                    onClick={() => handleViewShip(row)}
                >
                    <PlaceIcon />
                </IconButton>
                </StyledTableCell2>
                <StyledTableCell2 align="center">{row.customerSAP}</StyledTableCell2>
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
                    colSpan={10}
                >
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 1, mt: 2 }}>
                            <Typography variant="h6" fontWeight={600} color="#2A3547">Manage Subsidiary Company</Typography>
                            <Typography variant="h7" color="#9b9b9b">จัดการข้อมูลบริษัทย่อย</Typography>
                            <Table aria-label="simple table" sx={{ mt: 2 }}>
                                <TableHead>
                                    <TableRow>
                                        <StyledTableCell align="center">#</StyledTableCell>
                                        <StyledTableCell align="center">ชื่อบริษัท</StyledTableCell>
                                        <StyledTableCell align="center">รายละเอียดบริษัท</StyledTableCell>
                                        <StyledTableCell align="center">Customer SAP</StyledTableCell>
                                        <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                        <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                                        <StyledTableCell align="center">ลบ</StyledTableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody >
                                    {row.subsidiaryCompany && row.subsidiaryCompany.length > 0 ? (
                                        row.subsidiaryCompany.map((com, idx) => (
                                            <TableRow
                                                key={com.companyId}
                                                sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                                            >

                                                <StyledTableCell align="center">{`${props.index + 1}-${idx + 1}`}</StyledTableCell>
                                                <StyledTableCell align="center">
                                                    {com.companyName}
                                                </StyledTableCell>
                                                <StyledTableCell align="center">{com.companyDesc}</StyledTableCell>
                                                <StyledTableCell align="center">{com.customerSAP}</StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <IconButton
                                                        aria-label="edit"
                                                        color="secondary"
                                                        onClick={() => handleEditUser2(com)}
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
                open={open1}
                onClose={handleClose1}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={modalStyle}>
                    <Typography id="modal-modal-title" variant="h6" component="h2">
                        รายละเอียดที่อยู่บริษัท
                    </Typography>

                    <br></br>
                    <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>สถานที่อยู่</Typography>
                    <Typography variant="subtitle2">{shipAddress}</Typography>

                    <br></br>
                    <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>เขต</Typography>
                    <Typography variant="subtitle2">{shipDistrict}</Typography>

                    <br></br>
                    <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>จังหวัด</Typography>
                    <Typography variant="subtitle2">{shipProvince}</Typography>

                    <br></br>
                    <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>รหัสไปรษณีย์</Typography>
                    <Typography variant="subtitle2">{shipPostcode}</Typography>

                    <br></br>
                    <Typography variant="subtitle1" sx={{ color: "#5757ce" }}>เบอร์โทรศัพท์</Typography>
                    <Typography variant="subtitle2">{shipPhone}</Typography>



                </Box>
            </Modal>

            <Modal
                open={openSub}
                onClose={handleCloseSub}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={modalStyle}>
                    <Typography id="modal-modal-title" variant="h6" component="h2">
                        แก้ไขข้อมูลบริษัทย่อย
                    </Typography>

                    <TextField
                        margin="normal"
                        id="companyName"
                        label="ชื่อบริษัท"
                        name="companyName"
                        autoComplete="companyName"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !companySub.companyName}
                        helperText={isSubmitted && !companySub.companyName ? "กรุณากรอกชื่อบริษัท" : ""}
                        value={companySub.companyName}
                        onChange={(e) => setCompanySub({ ...companySub, companyName: removeSpecialCharacters(e.target.value) })}
                        inputProps={{ maxLength: 200 }}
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
                        error={isSubmitted && !companySub.companyDesc}
                        helperText={isSubmitted && !companySub.companyDesc ? "กรุณากรอกรายละเอียดบริษัท" : ""}
                        value={companySub.companyDesc}
                        onChange={(e) => setCompanySub({ ...companySub, companyDesc: removeSpecialCharacters(e.target.value) })}
                        inputProps={{ maxLength: 200 }}
                    />
                    <br></br>
                    <TextField
                        margin="normal"
                        id="customerSAP"
                        label="Customer SAP"
                        name="customerSAP"
                        autoComplete="customerSAP"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !companySub.customerSAP}
                        helperText={isSubmitted && !companySub.customerSAP ? "กรุณากรอก Customer SAP" : ""}
                        value={companySub.customerSAP}
                        onChange={(e) => setCompanySub({ ...companySub, customerSAP: removeSpecialCharacters(e.target.value) })}
                        inputProps={{ maxLength: 50 }}
                    />
                    <br></br>
                    <br></br>

                    <Button
                        variant="contained"
                        sx={{ float: "right" }}
                        onClick={saveCompanySub}
                    >
                        Save
                    </Button>
                </Box>
            </Modal>

            <Modal
                open={openMain}
                onClose={handleCloseMain}
                aria-labelledby="modal-modal-title"
                aria-describedby="modal-modal-description"
            >
                <Box sx={modalStyle}>
                    <Typography id="modal-modal-title" variant="h6" component="h2">
                        แก้ไขข้อมูลบริษัทหลัก
                    </Typography>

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
                        onChange={(e) => setCompanyName(removeSpecialCharacters(e.target.value))}
                        inputProps={{ maxLength: 200 }}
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
                        onChange={(e) => setCompanyDesc(removeSpecialCharacters(e.target.value))}
                        inputProps={{ maxLength: 200 }}
                    />
                    <br></br>
                    <TextField
                        margin="normal"
                        id="customerSAP"
                        label="Customer SAP"
                        name="customerSAP"
                        autoComplete="customerSAP"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !customerSAP}
                        helperText={isSubmitted && !customerSAP ? "กรุณากรอก Customer SAP" : ""}
                        value={customerSAP}
                        onChange={(e) => setCustomerSAP(removeSpecialCharacters(e.target.value))}
                        inputProps={{ maxLength: 50 }}
                    />
                    <br></br>
                    <br></br>

                    <Typography id="modal-modal-title" variant="h6" component="h2">
                        แก้ไขที่อยู่ของบริษัท
                    </Typography>

                    <TextField
                        margin="normal"
                        id="shipAddress"
                        label="สถานที่อยู่ (Ex. 132 ซอย เจริญราษฎร์ 7 แขวงบางโคล่)"
                        name="shipAddress"
                        autoComplete="shipAddress"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !shipAddress}
                        helperText={isSubmitted && !shipAddress ? "กรุณากรอก สถานที่อยู่" : ""}
                        value={shipAddress}
                        onChange={(e) => setShipAddress(removeSpecialCharacters(e.target.value))}
                        inputProps={{ maxLength: 200 }}
                    />
                    <TextField
                        margin="normal"
                        id="shipDistrict"
                        label="เขต (Ex. เขตบางคอแหลม)"
                        name="shipDistrict"
                        autoComplete="shipDistrict"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !shipDistrict}
                        helperText={isSubmitted && !shipDistrict ? "กรุณากรอก เขต" : ""}
                        value={shipDistrict}
                        onChange={(e) => setShipDistrict(removeSpecialCharacters(e.target.value))}
                        inputProps={{ maxLength: 200 }}
                    />
                    <TextField
                        margin="normal"
                        id="shipProvince"
                        label="จังหวัด (Ex. กรุงเทพมหานคร)"
                        name="shipProvince"
                        autoComplete="shipProvince"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !shipProvince}
                        helperText={isSubmitted && !shipProvince ? "กรุณากรอก จังหวัด" : ""}
                        value={shipProvince}
                        onChange={(e) => setShipProvince(removeSpecialCharacters(e.target.value))}
                        inputProps={{ maxLength: 200 }}
                    />
                    <TextField
                        margin="normal"
                        id="shipPostcode"
                        label="รหัสไปรษณีย์ (Ex. 10120)"
                        name="shipPostcode"
                        autoComplete="shipPostcode"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !shipPostcode}
                        helperText={isSubmitted && !shipPostcode ? "กรุณากรอก รหัสไปรษณีย์" : ""}
                        value={shipPostcode}
                        onChange={(e) => setShipPostcode(formatPostCode(e.target.value))}
                        inputProps={{ maxLength: 5 }}
                    />
                    <TextField
                        margin="normal"
                        id="shipPhone"
                        label="เบอร์ติดต่อ (Ex. 0123456789)"
                        name="shipPhone"
                        autoComplete="shipPhone"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !shipPhone}
                        helperText={isSubmitted && !shipPhone ? "กรุณากรอก เบอร์ติดต่อ" : ""}
                        value={shipPhone}
                        onChange={(e) => setShipPhone(formatPhoneNumber(e.target.value))}
                        inputProps={{ maxLength: 20 }}

                    />
                    <br></br>
                    <br></br>
                    <Button
                        variant="contained"
                        sx={{ float: "right" }}
                        onClick={handleUpdateCompany}
                    >
                        Save
                    </Button>
                </Box>
            </Modal>

        </React.Fragment>
    )
}

export default CompanyData;