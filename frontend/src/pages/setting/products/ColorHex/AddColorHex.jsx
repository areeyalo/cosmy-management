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
    FormControlLabel,
    Checkbox
} from "@mui/material";
import ColorHexService from "../../../../services/ColorHexService";
import AlertService from "../../../../services/AlertService";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import Swal from "sweetalert2";

const AddColorHex = () => {
    const [empId, setEmpId] = useState("");
    const [colorGroup, setColorGroup] = useState('');
    const [colorNameTh, setColorNameTh] = useState('');
    const [colorNameEn, setColorNameEn] = useState('');
    const [colorCode, setColorCode] = useState('');
    const [colorCodeHex, setColorCodeHex] = useState('');
    const [isIso, setIsIso] = useState('');
    const [flagDel, setFlagDel] = useState(0);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleClear = () => {
        setColorGroup('');
        setColorNameTh('');
        setColorNameEn('');
        setColorCode('');
        setColorCodeHex('');
        setIsIso('');
    }

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    const handleSaveNewColorHex = async () => {
        setIsSubmitted(true);

        if (!colorGroup || !colorCode || !colorCodeHex) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        } else if (colorGroup.trim().length == 0 || colorCode.trim().length == 0 || colorCodeHex.trim().length == 0) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        dispatch(showLoading());

        let datas = {
            colorGroup: colorGroup,
            colorNameTh: colorNameTh,
            colorNameEn: colorNameEn,
            colorCode: colorCode,
            colorCodeHex: colorCodeHex,
            isIso: isIso,
            flagDel: flagDel
        };
        let result = await ColorHexService.saveOrUpdateColorHex(datas, empId).catch((error) => {
            dispatch(unLoading());
              if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }

        });
        if (result) {
            dispatch(unLoading());
            Swal.fire({
                title: "Success",
                text: "เพิ่มข้อมูลสำเร็จแล้ว",
                icon: "success",
                confirmButtonText: "OK",
            }).then((result) => {
                if (result.isConfirmed) {
                    navigate('/setting/colorHex', { state: { refresh: true } });
                    window.location.reload();
                }
            });
            handleClear();
        }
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
                Add ColorHex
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
                เพิ่มข้อมูลรหัสสี(HEX)
            </Typography>
            <Grid container spacing={2} mt={3}>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <TextField
                            required
                            error={isSubmitted && (!colorGroup || colorGroup.trim().length == 0)}
                            helperText={isSubmitted && (!colorGroup || colorGroup.trim().length == 0) ? "กรุณากรอกชื่อกลุ่มสี" : ""}
                            margin="normal"
                            id="colorGroup"
                            label="ชื่อกลุ่มสี"
                            name="colorGroup"
                            autoComplete="colorGroup"
                            variant="standard"
                            fullWidth
                            value={colorGroup}
                            onChange={(e) => setColorGroup(e.target.value)}
                            inputProps={{ maxLength: 255 }}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="colorNameTh"
                            label="รายละเอียดสี(TH)"
                            name="colorNameTh"
                            autoComplete="colorNameTh"
                            variant="standard"
                            fullWidth
                            value={colorNameTh}
                            onChange={(e) => setColorNameTh(e.target.value)}
                            inputProps={{ maxLength: 255 }}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <TextField
                            margin="normal"
                            id="colorNameEn"
                            label="รายละเอียดสี(EN)"
                            name="colorNameEn"
                            autoComplete="colorNameEn"
                            variant="standard"
                            fullWidth
                            value={colorNameEn}
                            onChange={(e) => setColorNameEn(e.target.value)}
                            inputProps={{ maxLength: 255 }}
                        />
                    </Box>
                </Grid>

                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            required
                            error={isSubmitted && (!colorCode || colorCode.trim().length == 0)}
                            helperText={isSubmitted && (!colorCode || colorCode.trim().length == 0) ? "กรุณากรอกรหัสสี" : ""}
                            margin="normal"
                            id="colorCode"
                            label="รหัสสี"
                            name="colorCode"
                            autoComplete="colorCode"
                            variant="standard"
                            fullWidth
                            value={colorCode}
                            onChange={(e) => setColorCode(e.target.value)}
                            inputProps={{ maxLength: 255 }}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <TextField
                            required
                            error={isSubmitted && (!colorCodeHex || colorCodeHex.trim().length == 0)}
                            helperText={isSubmitted && (!colorCodeHex || colorCodeHex.trim().length == 0) ? "กรุณากรอกรหัสสี(HEX)" : ""}
                            margin="normal"
                            id="colorCodeHex"
                            label="รหัสสี(HEX)"
                            name="colorCodeHex"
                            autoComplete="colorCodeHex"
                            variant="standard"
                            fullWidth
                            value={colorCodeHex}
                            onChange={(e) => setColorCodeHex(e.target.value)}
                            inputProps={{ maxLength: 7 }}
                        />
                    </Box>
                </Grid>
                <Grid item xs={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <FormControlLabel
                                control={<Checkbox />}
                                label="ISO"
                                value={isIso}
                                onChange={(e) => setIsIso(e.target.checked)}
                            />
                        </FormGroup>
                    </Box>
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
                <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }} onClick={handleSaveNewColorHex}>
                    Save
                </Button>
            </Box>
        </TableContainer>
    )
}

export default AddColorHex;