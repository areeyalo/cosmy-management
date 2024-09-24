import React, { useEffect, useState } from "react";
import {
    Grid,
    Box,
    Button,
    Typography,
    TextField,
    TableContainer,
    Paper,
    FormGroup,
    InputLabel,
    MenuItem,
    Select,
    FormHelperText
} from "@mui/material";
import CompanyService from "../../services/CompanyService";
import AlertService from "../../services/AlertService";
import CustomerService from "../../services/CustomerService";
import moment from 'moment';
import { showLoading, unLoading } from "../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';

const AddCustomer = () => {
    const [companyData, setCompanyData] = useState([]);
    const [rolesData, setRolesData] = useState([]);
    const [selectedCompany, setSelectedCompany] = React.useState("-1");
    const [selectedRole, setSelectedRole] = React.useState("-1");

    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [email, setEmail] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [empId, setEmpId] = useState("");
    const [custName, setCustName] = useState('');
    const [custSurname, setCustSurname] = useState('');
    const [phoneNo, setPhoneNo] = useState('');
    const [location, setLocation] = useState('');
    const [district, setDistrict] = useState('');
    const [province, setProvince] = useState('');
    const [postcode, setPostcode] = useState('');
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    const handleCompanyChange = (event) => {
        setSelectedCompany(event.target.value);
    };

    useEffect(() => {
        getCompanyData();
        getRoleCustsData();
    }, []);

    const getCompanyData = async () => {
        dispatch(showLoading());
        let result = await CompanyService.getCompanyAllData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setCompanyData(result);
        dispatch(unLoading());
    };

    const getRoleCustsData = async () => {
        dispatch(showLoading());
        let result = await CustomerService.getRoleCustsData().catch((error) => {
            if (error) {
                AlertService.showMessageError(error.message);
                return;
            }
        });
        console.log(result);
        setRolesData(result);
        dispatch(unLoading());
    };

    const handleSaveNewCustomer = async () => {
        setIsSubmitted(true);

        if (!username || !password || !custName || !custSurname || !phoneNo || !location || !district
             || !province || !postcode || selectedCompany === '-1' || selectedRole === '-1' || !email) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }
        dispatch(showLoading());
        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            username: username,
            password: password,
            role: selectedRole,
            email: email,
            companyCode: selectedCompany,
            custName: custName,
            custSurname: custSurname,
            flagDel: flagDel,
            createdOn: createdOn,
            createdBy: empId,
            phoneNo: phoneNo,
            location: location,
            district: district,
            province: province,
            postcode: postcode
        };
        let result = await CustomerService.saveOrUpdateCustomer(datas, empId).catch((error) => {
            AlertService.showMessageError(error.message);
            return;
        });
        if (result) {
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            navigate('/company/customer', { state: { refresh: true } });
            
        }
        dispatch(unLoading());
    }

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
                Add Customer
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
                เพิ่มข้อมูลลูกค้า
            </Typography>
            <Grid container spacing={2} mt={3}>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel
                                id="label-select-company"
                                variant="subtitle1"
                            >
                                รายชื่อบริษัท
                            </InputLabel>
                            <Select
                                labelId="label-select-company"
                                id="select-company"
                                value={selectedCompany}
                                label="Company"
                                onChange={handleCompanyChange}
                                fullWidth
                                required
                                error={isSubmitted && selectedCompany === '-1'}
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {companyData.map((com) => (
                                    <MenuItem value={com.companyCode}>{com.companyName} ({com.companyCode})</MenuItem>
                                ))}
                            </Select>
                            {isSubmitted && selectedCompany === '-1' && (
                                <FormHelperText error>กรุณาเลือกบริษัท</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="username"
                            label="Username"
                            name="username"
                            autoComplete="username"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !username}
                            helperText={isSubmitted && !username ? "กรุณากรอก username" : ""}
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                        />
                    </Box>
                </Grid>

                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="passsword"
                            label="Passsword"
                            name="passsword"
                            autoComplete="passsword"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !password}
                            helperText={isSubmitted && !password ? "กรุณากรอก password" : ""}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            type="password"
                        />
                    </Box>
                </Grid>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel
                                id="label-select-role"
                                variant="subtitle1"
                            >
                                สถานะในระบบ
                            </InputLabel>
                            <Select
                                labelId="label-select-role"
                                id="select-role"
                                required
                                error={isSubmitted && selectedRole === '-1'}
                                value={selectedRole}
                                label="Role"
                                onChange={(e) => setSelectedRole(e.target.value)}
                                fullWidth
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {rolesData.map((role) => (
                                    <MenuItem value={role.roleName}>{role.roleName}</MenuItem>
                                ))}
                            </Select>
                            {isSubmitted && selectedRole === '-1' && (
                                <FormHelperText error>กรุณาเลือกสถานะในระบบ</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="email"
                            label="Email"
                            name="email"
                            autoComplete="email"
                            variant="standard"
                            fullWidth
                            required
                            value={email}
                            error={isSubmitted && !email}
                            helperText={isSubmitted && !email ? "กรุณากรอก email" : ""}
                            onChange={(e) => setEmail(e.target.value)}
                        />
                    </Box>
                </Grid>
                <Grid item xs={12}>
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
                        รายละเอียดลูกค้า
                    </Typography>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="custName"
                            label="ชื่อลูกค้า"
                            name="custName"
                            autoComplete="custName"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !custName}
                            helperText={isSubmitted && !custName ? "กรุณากรอก ชื่อลูกค้า" : ""}
                            value={custName}
                            onChange={(e) => setCustName(e.target.value)}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="custSurname"
                            label="นามสกุลลูกค้า"
                            name="custSurname"
                            autoComplete="custSurname"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !custSurname}
                            helperText={isSubmitted && !custSurname ? "กรุณากรอก นามสกุลลูกค้า" : ""}
                            value={custSurname}
                            onChange={(e) => setCustSurname(e.target.value)}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="phoneNo"
                            label="เบอร์ติดต่อ (Ex. 0123456789)"
                            name="phoneNo"
                            autoComplete="phoneNo"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !phoneNo}
                            helperText={isSubmitted && !phoneNo ? "กรุณากรอก เบอร์ติดต่อ" : ""}
                            value={phoneNo}
                            onChange={(e) => {
                                const onlyNums = e.target.value.replace(/\D/g, ''); 
                                setPhoneNo(onlyNums);
                              }}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="location"
                            label="สถานที่อยู่ (Ex. 132 ซอย เจริญราษฎร์ 7 แขวงบางโคล่)"
                            name="location"
                            autoComplete="location"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !location}
                            helperText={isSubmitted && !location ? "กรุณากรอก สถานที่อยู่" : ""}
                            value={location}
                            onChange={(e) => setLocation(e.target.value)}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="district"
                            label="เขต (Ex. เขตบางคอแหลม)"
                            name="district"
                            autoComplete="district"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !district}
                            helperText={isSubmitted && !district ? "กรุณากรอก เขต" : ""}
                            value={district}
                            onChange={(e) => setDistrict(e.target.value)}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="province"
                            label="จังหวัด (Ex. กรุงเทพมหานคร)"
                            name="province"
                            autoComplete="province"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !province}
                            helperText={isSubmitted && !province ? "กรุณากรอก จังหวัด" : ""}
                            value={province}
                            onChange={(e) => setProvince(e.target.value)}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="postcode"
                            label="รหัสไปรษณีย์ (Ex. 10120)"
                            name="postcode"
                            autoComplete="postcode"
                            variant="standard"
                            fullWidth
                            required
                            error={isSubmitted && !postcode}
                            helperText={isSubmitted && !postcode ? "กรุณากรอก รหัสไปรษณีย์" : ""}
                            value={postcode}
                            onChange={(e) => setPostcode(e.target.value)}
                        />
                    </Box>
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
                <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }} onClick={handleSaveNewCustomer}>
                    Save
                </Button>
            </Box>
        </TableContainer>
    );
};

export default AddCustomer;