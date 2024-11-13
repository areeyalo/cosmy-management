import React, { useEffect, useState } from "react";
import {
    Grid,
    FormGroup,
    InputLabel,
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
    const [companyCode, setCompanyCode] = useState('');
    const [customerSAP, setCustomerSAP] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const row = props.data;

    // const [companyName, setCompanyName] = useState('');
    // const [companyDesc, setCompanyDesc] = useState('');
    
    // const [customerSAP, setCustomerSAP] = useState('');

    console.log("data row",row);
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
    const [open2, setOpen2] = useState(false);
    const [open1, setOpen1] = useState(false);
    const [openSub, setOpenSub] = useState(false);
    const handleOpenSub = () => setOpenSub(true);
    const handleCloseSub = () => setOpenSub(false);
    const [openMain, setOpenMain] = useState(false);
    const handleOpenMain = () => setOpenMain(true);
    const handleCloseMain = () => setOpenMain(false);
    const handleOpen1 = () => setOpen1(true);
    const handleClose1 = () => setOpen1(false);
    const handleOpen = () => setOpen2(true);
    const handleClose = () => setOpen2(false);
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
            if (error) {
                AlertService.showMessageError(error.message);
                return
            }
        });
        console.log(resultShip);
        setShippingAddressData(resultShip.shipNo);
    }

    const getCompanyData = async () => {
        let resultCom = await CompanyService.getCompanyData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(resultCom);
        setCompanyData(resultCom.parentCompany);
    };

    const handleUpdateCompany = async () => {
        setIsSubmitted(true);

        if (!companyName || !companyDesc || !shipPhone || !shipAddress || !shipDistrict|| !shipProvince || !shipPostcode) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        dispatch(showLoading());

        let datas1 = {
            companyId: companyId, 
            companyName: companyName,
            companyDesc: companyDesc,
            customerSAP: customerSAP,
            parentCompany: parentCompany,
            flagDel: flagDel,

        };

        console.log("data company1: ", datas1);

        //dispatch(showLoading());
        let result1 = 
        await CompanyService.saveOrUpdateCompany(datas1, empId).catch((error) => {
	    handleClose();
            AlertService.showMessageError(error.message);
            return;
        });


        if (result1.companyId) {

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

        console.log("data company2: ", datas2);

        dispatch(showLoading());

        let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId).catch((error) => {
	    handleClose();
            AlertService.showMessageError(error.message);
            return;
        });
        

        console.log(result2);

        dispatch(unLoading());
            //console.log("CompanyId: ", result2.companyId);
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            window.location.reload();

        // if (result) {
        //     handleClose();
        //     AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
        // }
        // dispatch(unLoading());
    }
}

//สำรองล่า
//     const handleUpdateCompany = async () => {
//         setIsSubmitted(true);

//         if (!companyName || !companyDesc || !shipPhone || !shipAddress || !shipDistrict|| !shipProvince || !shipPostcode) {
//             AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
//             return;
//         }

//         dispatch(showLoading());

//         let datas1 = {
//             companyName: companyName,
//             companyDesc: companyDesc,
//             flagDel: flagDel,

//         };

//         console.log("data company1: ", datas1);

//         //dispatch(showLoading());
//         let result1 = await CompanyService.saveOrUpdateCompany(datas1, empId).catch((error) => {
// 	    handleClose();
//             AlertService.showMessageError(error.message);
//             return;
//         });


//         if (result1 && result1.companyId) {

//         let datas2 = {

// 	        shipPhone: shipPhone,
//             shipAddress: shipAddress,
//             shipDistrict: shipDistrict,
//             shipProvince: shipProvince,
//             shipPostcode: shipPostcode,
//             shipNo: shipNo,
//             companyId: companyId
//         };

//         datas2.companyId = result1.companyId;

//         console.log("data company2: ", datas2);

//         //dispatch(showLoading());

//         let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId).catch((error) => {
// 	    handleClose();
//             AlertService.showMessageError(error.message);
//             return;
//         });
        

//         console.log(result2);

//         dispatch(unLoading());
//             //console.log("CompanyId: ", result2.companyId);
//             AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
//             window.location.reload();

//         // if (result) {
//         //     handleClose();
//         //     AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
//         // }
//         // dispatch(unLoading());
//     }
// }

    //ver สำรอง
    // const handleUpdateCompany = async () => {
    //     setIsSubmitted(true);

    //     if (!companyName || !companyDesc || !shipPhone || !shipAddress || !shipDistrict|| !shipProvince || !shipPostcode) {
    //         AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
    //         return;
    //     }
    //     let datas1 = {
    //         companyName: companyName,
    //         companyDesc: companyDesc,
    //         flagDel: flagDel,

    //     };
    //     dispatch(showLoading());
    //     let result1 = await CompanyService.saveOrUpdateCompany(datas1, empId).catch((error) => {
	//     handleClose();
    //         AlertService.showMessageError(error.message);
    //         return;
    //     });

    //     let datas2 = {

	//         shipPhone: shipPhone,
    //         shipAddress: shipAddress,
    //         shipDistrict: shipDistrict,
    //         shipProvince: shipProvince,
    //         shipPostcode: shipPostcode,
    //         shipNo: shipNo,
    //         companyId: companyId

    //     };
    //     dispatch(showLoading());
    //     let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId).catch((error) => {
	//     handleClose();
    //         AlertService.showMessageError(error.message);
    //         return;
    //     });
        

    //     if (result) {
    //         handleClose();
    //         AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
    //     }
    //     dispatch(unLoading());
    // }


    // const handleUpdateCompany = async () => {
    //     setIsSubmitted(true);

    //     if (!companyName || !companyDesc || !shipPhone || !shipAddress || !shipDistrict|| !shipProvince || !shipPostcode) {
    //         AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
    //         return;
    //     }
    //     let datas = {
    //         companyName: companyName,
    //         companyDesc: companyDesc,
    //         flagDel: flagDel,
	//     shipPhone: shipPhone,
    //         shipAddress: shipAddress,
    //         shipDistrict: shipDistrict,
    //         shipProvince: shipProvince,
    //         shipPostcode: shipPostcode,

    //     };
    //     dispatch(showLoading());
    //     let result = await CompanyService.saveOrUpdateCompany(datas, empId).catch((error) => {
	//     handleClose();
    //         AlertService.showMessageError(error.message);
    //         return;
    //     });
    //     if (result) {
    //         handleClose();
    //         AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
    //     }
    //     dispatch(unLoading());
    // }

    const handleViewShip = (com) => {
        dispatch(showLoading());
        // setCompanyName(com.companyName);
        // setCompanyDesc(com.companyDesc);
        // setCompanyCode(com.companyCode);                                                  
        // setFlagDel(com.flagDel);
        setCompanyId(com.companyId);

        setShipNo(com.shippingAddress.shipNo);
        setShipAddress(com.shippingAddress.shipAddress);
        setShipDistrict(com.shippingAddress.shipDistrict);
        setShipProvince(com.shippingAddress.shipProvince);
        setShipPostcode(com.shippingAddress.shipPostcode);
        setShipPhone(com.shippingAddress.shipPhone);
        handleOpen1();
        dispatch(unLoading());

        console.log("viewship", com);
    };
    
    const handleEditUser = (com) => {

        dispatch(showLoading());
        setCompanyName(com.companyName);
        setCompanyDesc(com.companyDesc);
        setCompanyCode(com.companyCode);                                                  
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

        console.log("com", com);
    };



    console.log("CompanyId before edit:" ,companyId);

    const handleEditUser2 = (com2) => {
        dispatch(showLoading());
        setCompanySub(com2);

        //handleOpen();
        handleOpenSub();
        dispatch(unLoading());

        console.log("com2", com2);
    };

    const saveCompanySub = async() => {
    
        setIsSubmitted(true);

        if (!companySub.companyName || !companySub.companyDesc || !companySub.customerSAP ) {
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

        console.log("data companySub: ", dataSub);

        // //dispatch(showLoading());
        let result = 
        await CompanyService.saveOrUpdateCompany(dataSub, empId).catch((error) => {
	    handleCloseSub();
            AlertService.showMessageError(error.message);
            return;
        });

        if (result) {
            console.log("Company updated successfully:", result);
        } else {
            console.log("Failed to update company");
        }
    

        console.log("companyId sub: ", companySub.companyId);

        dispatch(unLoading());
            //console.log(result);
           window.location.reload();
        console.log(companySub);
    }

    
   
    const handleCancelCompany = async (company, checked) => {
        const flagDel = checked ? "0" : "1";
        const data = {
            //companyCode: company.companyCode,
            companyId: company.companyId,
            flagDel: flagDel,
        };
        dispatch(showLoading());
        let result = await CompanyService.updateFlagDel(data, empId).catch(
            (error) => {
                AlertService.showMessageError(error.message);
                return;
            }
        );
        console.log("flagdel:", flagDel);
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
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${com.companyName} (${com.companyId}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                console.log(empId)
                dispatch(showLoading());
                let result1 = await CompanyService.deleteCompany(com.companyId, empId).catch(
                    (error) => {
                        AlertService.showMessageErrorAPI(error);
                        return;
                    }
                );
                let result2 = await ShippingAddressService.deleteShipping(com.companyId, empId).catch(
                    (error) => {
                        AlertService.showMessageErrorAPI(error);
                        return;
                    }
                );
                if (result1 && result2 === "success") {
                    AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
                }
            }
            dispatch(unLoading());
        });
    };

    //origi
    // const handleDeleteUser = async (com) => {                                               
    //     Swal.fire({
    //         icon: "question",
    //         title: "คุณแน่ใจใช่หรือไม่?",
    //         text: `คุณแน่ใจว่าต้องการลบข้อมูลของ ${com.companyName} (${com.companyId}) โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
    //         showCancelButton: true,
    //         confirmButtonText: "ยืนยัน",
    //         confirmButtonColor: "#003F51",
    //         cancelButtonText: "ยกเลิก",
    //     }).then(async (result) => {
    //         if (result.isConfirmed) {
    //             console.log(empId)
    //             dispatch(showLoading());
    //             let result = await CompanyService.deleteCompany(com.companyId, empId).catch(
    //                 (error) => {
    //                     AlertService.showMessageErrorAPI(error);
    //                     return;
    //                 }
    //             );
    //             if (result === "success") {
    //                 AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
    //             }
    //         }
    //         dispatch(unLoading());
    //     });
    // };

    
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
                {/*<StyledTableCell2 align="center">{row.companyCode}</StyledTableCell2>*/}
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
                                        {/*<StyledTableCell align="center">รหัสบริษัท</StyledTableCell>*/}
                                        <StyledTableCell align="center">Customer SAP</StyledTableCell>
                                        <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                        <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                                        <StyledTableCell align="center">ลบ</StyledTableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody >
                                    {/* <TableRow key={props.index} sx={{ "& > *": { borderBottom: "unset" } }}>
                <StyledTableCell2 align="center">{props.index + 1}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.companyName}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.companyDesc}</StyledTableCell2> */}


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
                                                {/*<StyledTableCell align="center">{com.companyCode}</StyledTableCell>*/}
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
                                    {/* </TableRow> */}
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
                        onChange={(e) =>  setCompanySub({...companySub, companyName : e.target.value})}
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
                        onChange={(e) => setCompanySub({...companySub, companyDesc : e.target.value})}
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
                        onChange={(e) => setCompanySub({...companySub, customerSAP : e.target.value})}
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
                        onChange={(e) => setCustomerSAP(e.target.value)}
                    />
                    <br></br>
                    <br></br>
                 
                    <Typography id="modal-modal-title" variant="h6" component="h2">
                        แก้ไขรายละเอียดบริษัท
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
                        onChange={(e) => setShipAddress(e.target.value)}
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
                        onChange={(e) => setShipDistrict(e.target.value)}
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
                        onChange={(e) => setShipProvince(e.target.value)}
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
                        onChange={(e) => setShipPostcode(e.target.value)}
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
                                            onChange={(e) => {
                                                const onlyNums = e.target.value.replace(/\D/g, ''); 
                                                setShipPhone(onlyNums);
                                              }}
                                        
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