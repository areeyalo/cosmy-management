import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
    Typography,
    TableContainer,
    Paper,
    TextField,
    FormGroup,
    InputLabel,
    Select,
    MenuItem,
    FormHelperText
} from "@mui/material";
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import ShippingAddressService from "../../services/ShippingAddressService";

const AddCompany = () => {
    const [empId, setEmpId] = useState("");
    const [companyName, setCompanyName] = useState('');
    const [companyDesc, setCompanyDesc] = useState('');
    const [companyId, setCompanyId] = useState('');
    const [companyCode, setCompanyCode] = useState('');
    const [customerSAP, setcustomerSAP] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [parentCompany, setParentCompany] = useState([]);
    const [selectCompanyCode, setSelectCompanyCode] = useState("-1");
    const [selectCompany, setSelectCompany] = useState("-1");

    const [shipPhone, setShipPhone] = useState('');
    const [shipAddress, setShipAddress] = useState('');
    const [shipDistrict, setShipDistrict] = useState('');
    const [shipProvince, setShipProvince] = useState('');
    const [shipPostcode, setShipPostcode] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const [shipNo, setShipNo] = useState('');

    const [mainAddress, setMainAddress] = useState('');
    const [defaultAddressFlag, setDefaultAddressFlag] = useState('');

    const dispatch = useDispatch();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    useEffect(() => {
        getParentCompanyData();
    }, []);

    const getParentCompanyData = async () => {
        dispatch(showLoading());
        let result = await CompanyService.getParentCompanyData().catch((error) => {
            if (error) {
                dispatch(unLoading());
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setParentCompany(result);
        dispatch(unLoading());
    };


    const fetchParentCompanyShippingAddress = async (parentCompany) => {
        try {
            // ดึงข้อมูลที่อยู่จาก ShippingAddress ของบริษัทแม่
            const parentShippingData = await ShippingAddressService.getShippingData(parentCompany);
            if (parentShippingData) {
                setShipAddress(parentShippingData.shipAddress);
                setShipDistrict(parentShippingData.shipDistrict);
                setShipProvince(parentShippingData.shipProvince);
                setShipPostcode(parentShippingData.shipPostcode);
                setShipPhone(parentShippingData.shipPhone);
            }
        } catch (error) {
            console.error("Error fetching parent company shipping address: ", error.message);
        }
    };



    // // //ready too
    // const handleSaveNewCompany = async () => {
    //     setIsSubmitted(true);
    
    //     // ตรวจสอบข้อมูลที่จำเป็น
    //     if (!companyName || !companyDesc || !customerSAP || selectCompany === '-1' || (selectCompany !== "noParent" && selectCompanyCode === '-1')) {
    //         AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
    //         return;
    //     }
    
    //     // ตรวจสอบข้อมูลเพิ่มเติมเฉพาะกรณีที่ไม่มีบริษัทหลัก
    //     if (selectCompany === "noParent" && (!shipPhone || !shipAddress || !shipDistrict || !shipProvince || !shipPostcode)) {
    //         AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
    //         return;
    //     }
    
    //     dispatch(showLoading());

    //     // company บันทึกก่อน
    //     let datas1 = {
    //         companyName: companyName,
    //         companyDesc: companyDesc,
    //         companyId: companyId,
    //         customerSAP: customerSAP,
    //         flagDel: flagDel,
    //         parentCompany: selectCompanyCode !== "-1" && selectCompanyCode !== "ไม่มีบริษัทหลัก" ? selectCompanyCode : null,
    //         //shipNo: result2.shipNo // นำ shipNo จาก result2 มาใช้
            
    //     };
    
    //     console.log("data company1: ", datas1);
    
    //     // บันทึก Company
    //     let result1 = await CompanyService.saveOrUpdateCompany(datas1, empId)
    //         .catch((error) => {
    //             dispatch(unLoading());
    //             AlertService.showMessageError(error.message);
    //             return;
    //         });

    
    //     // ถ้าทั้งคู่สำเร็จ จะแสดงข้อความสำเร็จ
    //     if (result1 && result1.companyId) {
    //         // อัปเดต ShippingAddress ด้วย companyId ใหม่
    //         //result2.companyId = result1.companyId;


    //     // ข้อมูล ShippingAddress ที่ต้องบันทึก
    //     let datas2 = {
    //         shipPhone: shipPhone,
    //         shipAddress: shipAddress,
    //         shipDistrict: shipDistrict,
    //         shipProvince: shipProvince,
    //         shipPostcode: shipPostcode,
    //         shipNo: shipNo,
    //         companyId: companyId
    //     };
    
    //     datas2.companyId = result1.companyId;

    //     console.log("data company2: ", datas2);
        
    //     // บันทึก ShippingAddress 
    //     let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId)
    //         .catch((error) => {
    //             dispatch(unLoading());
    //             AlertService.showMessageError(error.message);
    //             return;
    //         });

    //     console.log(result2);
        
    //     // // ตรวจสอบว่า result2 สำเร็จและมี shipNo ที่ถูกสร้างขึ้นใหม่
    //     // if (!result2 || !result2.shipNo) {
    //     //     dispatch(unLoading());
    //     //     AlertService.showMessageError("การบันทึกข้อมูล Shipping Address ล้มเหลว");
    //     //     return;
    //     // }
    // };


    //         dispatch(unLoading());
    //         //console.log("CompanyId: ", result2.companyId);
    //         AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
    //         //window.location.reload();
    //     }



    // //ready too new
    const handleSaveNewCompany = async () => {
        setIsSubmitted(true);
    
        // ตรวจสอบข้อมูลที่จำเป็น
        if (!companyName || !companyDesc || !customerSAP || selectCompany === '-1' || (selectCompany !== "noParent" && selectCompanyCode === '-1')) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }
    
        // ตรวจสอบข้อมูลเพิ่มเติมเฉพาะกรณีที่ไม่มีบริษัทหลัก
        if (selectCompany === "noParent" && (!shipPhone || !shipAddress || !shipDistrict || !shipProvince || !shipPostcode)) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }
    
        dispatch(showLoading());

        // company บันทึกก่อน
        let datas1 = {
            companyName: companyName,
            companyDesc: companyDesc,
            companyId: companyId,
            customerSAP: customerSAP,
            flagDel: flagDel,
            parentCompany: selectCompanyCode !== "-1" && selectCompanyCode !== "ไม่มีบริษัทหลัก" ? selectCompanyCode : null,
            //shipNo: result2.shipNo // นำ shipNo จาก result2 มาใช้
            
        };
    
        console.log("data company1: ", datas1);
    
        // บันทึก Company
        let result1 = await CompanyService.saveOrUpdateCompany(datas1, empId)
            .catch((error) => {
                dispatch(unLoading());
                AlertService.showMessageError(error.message);
                return;
            });

    
        // ถ้าทั้งคู่สำเร็จ จะแสดงข้อความสำเร็จ
        if (result1 && result1.companyId) {
            // อัปเดต ShippingAddress ด้วย companyId ใหม่
            //result2.companyId = result1.companyId;
            if (selectCompanyCode !== "-1" && selectCompanyCode !== "noParent") {
                // ดึงข้อมูลที่อยู่จากบริษัทแม่
                let shipChild =await fetchParentCompanyShippingAddress(selectCompanyCode);
                console.log("ShippingAddress Child", shipChild);
            }


        // ข้อมูล ShippingAddress ที่ต้องบันทึก
        let datas2 = {
            shipPhone: shipPhone,
            shipAddress: shipAddress,
            shipDistrict: shipDistrict,
            shipProvince: shipProvince,
            shipPostcode: shipPostcode,
            shipNo: shipNo,
            companyId: companyId
        };
    
        datas2.companyId = result1.companyId;

        console.log("data company2: ", datas2);
        
        if (selectCompanyCode !== "-1" && selectCompanyCode !== "noParent") {
        

        }else{

              // บันทึก ShippingAddress 
        let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId)
            .catch((error) => {
                dispatch(unLoading());
                AlertService.showMessageError(error.message);
                return;
            });

            console.log(result2);
        }
      

        
        
        // // ตรวจสอบว่า result2 สำเร็จและมี shipNo ที่ถูกสร้างขึ้นใหม่
        // if (!result2 || !result2.shipNo) {
        //     dispatch(unLoading());
        //     AlertService.showMessageError("การบันทึกข้อมูล Shipping Address ล้มเหลว");
        //     return;
        // }
    };


            dispatch(unLoading());
            //console.log("CompanyId: ", result2.companyId);
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            window.location.reload();
            
        }

        
        
    


    // //ready
    // const handleSaveNewCompany = async () => {
    //     setIsSubmitted(true);
    
    //     // ตรวจสอบข้อมูลที่จำเป็น
    //     if (!companyName || !companyDesc || !customerSAP || selectCompany === '-1' || (selectCompany !== "noParent" && selectCompanyCode === '-1')) {
    //         AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
    //         return;
    //     }
    
    //     // ตรวจสอบข้อมูลเพิ่มเติมเฉพาะกรณีที่ไม่มีบริษัทหลัก
    //     if (selectCompany === "noParent" && (!shipPhone || !shipAddress || !shipDistrict || !shipProvince || !shipPostcode)) {
    //         AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
    //         return;
    //     }
    
    //     dispatch(showLoading());
    
    //     // ข้อมูล ShippingAddress ที่ต้องบันทึกก่อน
    //     let datas2 = {
    //         shipPhone: shipPhone,
    //         shipAddress: shipAddress,
    //         shipDistrict: shipDistrict,
    //         shipProvince: shipProvince,
    //         shipPostcode: shipPostcode,
    //         shipNo: shipNo,
    //     };
    
    //     console.log("data company2: ", datas2);
        
    //     // บันทึก ShippingAddress และรับ shipNo ที่ได้
    //     let result2 = await ShippingAddressService.saveOrUpdateShippingAddress(datas2, empId)
    //         .catch((error) => {
    //             dispatch(unLoading());
    //             AlertService.showMessageError(error.message);
    //             return;
    //         });

    //     console.log(result2);
        
    //     // ตรวจสอบว่า result2 สำเร็จและมี shipNo ที่ถูกสร้างขึ้นใหม่
    //     if (!result2 || !result2.shipNo) {
    //         dispatch(unLoading());
    //         AlertService.showMessageError("การบันทึกข้อมูล Shipping Address ล้มเหลว");
    //         return;
    //     }
    
    //     // ใช้ shipNo ที่ได้จาก result2 มาใส่ในข้อมูล company ก่อนบันทึก
    //     let datas1 = {
    //         companyName: companyName,
    //         companyDesc: companyDesc,
    //         companyId: companyId,
    //         customerSAP: customerSAP,
    //         flagDel: flagDel,
    //         parentCompany: selectCompanyCode !== "-1" && selectCompanyCode !== "ไม่มีบริษัทหลัก" ? selectCompanyCode : null,
    //         shipNo: result2.shipNo // นำ shipNo จาก result2 มาใช้
            
    //     };
    
    //     console.log("data company1: ", datas1);
    
    //     // บันทึก Company
    //     let result1 = await CompanyService.saveOrUpdateCompany(datas1, empId)
    //         .catch((error) => {
    //             dispatch(unLoading());
    //             AlertService.showMessageError(error.message);
    //             return;
    //         });

    
    //     // ถ้าทั้งคู่สำเร็จ จะแสดงข้อความสำเร็จ
    //     if (result1 && result2) {
    //         // อัปเดต ShippingAddress ด้วย companyId ใหม่
    //         result2.companyId = result1.companyId;

    //         // // อัปเดต ShippingAddress ในระบบอีกครั้ง
    //         // await ShippingAddressService.updateShippingAddress(result2, empId)
    //         //     .catch((error) => {
    //         //         dispatch(unLoading());
    //         //         AlertService.showMessageError("การอัปเดตข้อมูล Shipping Address ล้มเหลว");
    //         //         return;
    //         //     });

    //         dispatch(unLoading());
    //         console.log("CompanyId: ", result2.companyId);
    //         AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
    //         //window.location.reload();
    //     }
    // };

    return (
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
                        required
                        error={isSubmitted && !companyName}
                        helperText={isSubmitted && !companyName ? "กรุณากรอกชื่อบริษัท" : ""}
                        value={companyName}
                        onChange={(e) => setCompanyName(e.target.value)}
                        inputProps={{ maxLength: 200 }} 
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
                        required
                        error={isSubmitted && !companyDesc}
                        helperText={isSubmitted && !companyDesc ? "กรุณากรอกรายละเอียดบริษัท" : ""}
                        value={companyDesc}
                        onChange={(e) => setCompanyDesc(e.target.value)}
                        inputProps={{ maxLength: 200 }} 
                    />
                </Box>
            </Grid>

            <Grid item xs={4}>
                {/* <Box p={2} component="form">
                    <TextField
                        margin="normal"
                        id="companyCode"
                        label="รหัสบริษัท"
                        name="companyCode"
                        autoComplete="companyCode"
                        variant="standard"
                        fullWidth
                        required
                        error={isSubmitted && !companyCode}
                        helperText={isSubmitted && !companyCode ? "กรุณากรอกรหัสบริษัท" : ""}
                        value={companyCode}
                        onChange={(e) => setCompanyCode(e.target.value)}
                        inputProps={{ maxLength: 50 }} 
                    />
                </Box> */}
                <Box p={2} component="form">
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
                        onChange={(e) => setcustomerSAP(e.target.value)}
                        inputProps={{ maxLength: 50 }} 
                    />
                </Box>
            </Grid>
            <Grid item xs={4} md={4}>
                <Box p={2} component="form">
                    <FormGroup>
                        <InputLabel id="label-select-company" variant="subtitle1">
                            เลือกลักษณะบริษัท
                        </InputLabel>
                        <Select
                            labelId="label-select-company"
                            id="select-company"
                            value={selectCompany}
                            label="Company"
                            required
                            error={isSubmitted && selectCompany === '-1'}
                            onChange={(e) => setSelectCompany(e.target.value)}
                            fullWidth
                        >
                            <MenuItem value="-1">กรุณาเลือก</MenuItem>
                            <MenuItem value="noParent">ไม่มีบริษัทหลัก</MenuItem>
                            <MenuItem value="haveParent">มีบริษัทหลัก</MenuItem>
                        </Select>
                        {isSubmitted && selectCompany === '-1' && (
                            <FormHelperText error>กรุณาเลือกลักษณะบริษัท</FormHelperText>
                        )}
                    </FormGroup>
                </Box>
            </Grid>
            {selectCompany !== "noParent" && selectCompany !== "-1" && (
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company-parent" variant="subtitle1">
                                บริษัทหลัก
                            </InputLabel>
                            <Select
                                labelId="label-select-company-parent"
                                id="select-company-parent"
                                value={selectCompanyCode}
                                label="Company"
                                required
                                error={isSubmitted && selectCompanyCode === '-1'}
                                onChange={(e) => setSelectCompanyCode(e.target.value)}
                                fullWidth
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {parentCompany.map((con) => (                                                                    //ดูตรงนี้ด้วย
                                    <MenuItem key={con.companyId} value={con.companyCode}>
                                        {con.companyName} ({con.companyCode})
                                    </MenuItem>
                                ))}
                            </Select>
                            {isSubmitted && selectCompanyCode === '-1' && (
                                <FormHelperText error>กรุณาเลือกบริษัทหลัก</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
            )}
        </Grid>

        {selectCompany === "noParent" && (
                <>
                    <br></br>

        <br></br>
        <Typography
            variant="subtitle"
            sx={{
                marginLeft: "1rem",
                paddingBottom: "1rem",
                marginTop: "1rem",
                color: "#9b9b9b",
            }}
        >
            รายละเอียดบริษัท
        </Typography>
        <Grid container spacing={2}>
                <Grid item xs={4}>
                    <Box p={2} component="form">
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
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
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
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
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
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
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
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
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
                    </Box>
                </Grid>
        </Grid>
        </>
        )}
        
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
            <Button 
                variant="contained" 
                sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }}
                onClick={handleSaveNewCompany}
            >
                Save
            </Button>
        </Box>
    </TableContainer>
    )
    
}

export default AddCompany;