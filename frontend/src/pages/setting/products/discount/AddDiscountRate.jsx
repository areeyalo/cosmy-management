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
import ContractService from "../../../../services/ContractService";
import AlertService from "../../../../services/AlertService";
import DeleteIcon from '@mui/icons-material/Delete';
import IconButton from '@mui/material/IconButton';
import DiscountService from "../../../../services/DiscountService";
import { useDispatch } from "react-redux";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";

const AddDiscountRate = () => {
    const [contractData, setContractData] = useState([]);
    const [empId, setEmpId] = useState("");
    const [selectedContract, setSelectedContract] = useState("-1");
    const [lots, setLots] = useState([{ lotNo: 1, sequences: [{ discSeqId: 10, discSeqCycle: "ID1001", contractId: 0, discMinItem: 0, discMaxItem: 0, discPerRate: 0, }] }]);
    const [isSubmitted, setIsSubmitted] = useState(false);

    const dispatch = useDispatch();

    useEffect(() => {
        getContractDataAll();
        setEmpId(localStorage.getItem("empId"));
    }, [])

    const getContractDataAll = async () => {
        dispatch(showLoading());
        let result = await ContractService.getContractDataAll().catch((error) => {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        if (result) {
            setContractData(result);
        } else {
            setContractData([]);
        }
        dispatch(unLoading());
    };

    const handleCompanyChange = async (event) => {
        const newSelectedContract = event.target.value;
        setSelectedContract(newSelectedContract);

        if (newSelectedContract !== "-1") {
            try {
                // Check if the contractId exists
                const response = await DiscountService.getByContractId(newSelectedContract);
                console.log(response)
                if (response.length > 0) {
                    const existingLots = response;
                    const maxLotNo = Math.max(...existingLots.map(lot => lot.lotNo), 0);
                    const nextLotNo = maxLotNo + 1;

                    // Set the lots with the next available lotNo
                    setLots([
                        {
                            lotNo: nextLotNo,
                            sequences: [
                                {
                                    discSeqId: 10,
                                    discSeqCycle: 'ID1001',
                                    contractId: newSelectedContract,
                                    discMinItem: '',
                                    discMaxItem: '',
                                    discPerRate: ''
                                }
                            ]
                        }
                    ]);
                } else {
                    // If no data exists, default to initial state
                    setLots([
                        {
                            lotNo: 1,
                            sequences: [
                                {
                                    discSeqId: 10,
                                    discSeqCycle: 'ID1001',
                                    contractId: newSelectedContract,
                                    discMinItem: '',
                                    discMaxItem: '',
                                    discPerRate: ''
                                }
                            ]
                        }
                    ]);
                }
            } catch (error) {
                if (error?.status === 401) {
                    return null;
                } else {
                    AlertService.showMessageError(error.message);
                    return null;
                }
            }
        }
    };

    const handleSequenceChange = (lotNo, discSeqId, field, value) => {
        setLots((prevLots) =>
            prevLots.map((lot) =>
                lot.lotNo === lotNo
                    ? {
                        ...lot,
                        sequences: lot.sequences.map((seq) =>
                            seq.discSeqId === discSeqId ? { ...seq, [field]: value } : seq
                        ),
                    }
                    : lot
            )
        );
    };

    const addLot = () => {
        const newLotNo = lots.length ? lots[lots.length - 1].lotNo + 1 : 1;
        setLots([...lots, { lotNo: newLotNo, sequences: [{ discSeqId: 10, discSeqCycle: `ID${newLotNo}001`, contractId: selectedContract, discMinItem: '', discMaxItem: '', discPerRate: '' }] }]);
    };

    const addSequence = (lotNo) => {
        setLots((prevLots) =>
            prevLots.map((lot) =>
                lot.lotNo === lotNo
                    ? {
                        ...lot,
                        sequences: [
                            ...lot.sequences,
                            {
                                discSeqId: lot.sequences.length ? lot.sequences[lot.sequences.length - 1].discSeqId + 10 : 10,
                                discSeqCycle: `ID${lotNo}${(lot.sequences.length + 1).toString().padStart(3, '0')}`,
                                contractId: selectedContract,
                                discMinItem: '',
                                discMaxItem: '',
                                discPerRate: '',
                            },
                        ],
                    }
                    : lot
            )
        );
    };


    const removeSequence = (lotNo, discSeqId) => {
        setLots((prevLots) =>
            prevLots.map((lot) =>
                lot.lotNo === lotNo
                    ? {
                        ...lot,
                        sequences: lot.sequences.filter((seq) => seq.discSeqId !== discSeqId),
                    }
                    : lot
            )
        );
    };

    const removeLot = (lotNo) => {
        setLots((prevLots) => prevLots.filter((lot) => lot.lotNo !== lotNo));
    };

    const formatResponse = (lots) => {
        return lots.flatMap(lot =>
            lot.sequences.map(seq => ({
                lotNo: lot.lotNo,
                discSeqId: seq.discSeqId,
                discSeqCycle: seq.discSeqCycle,
                contractId: seq.contractId,
                discMinItem: parseInt(seq.discMinItem, 10),
                discMaxItem: parseInt(seq.discMaxItem, 10),
                discPerRate: parseFloat(seq.discPerRate)
            }))
        );
    };

    const formattedResponse = formatResponse(lots);

    const handleSaveNewDiscountRate = async () => {
        setIsSubmitted(true);
        if (selectedContract === '-1') {
            AlertService.showMessageError("กรุณาเลือกสัญญา");
            return;
        }

        const hasInvalidData = formattedResponse.some(item => {
            return (
                item.discMinItem === undefined ||
                item.discMaxItem === undefined ||
                item.discPerRate === undefined ||
                item.discMinItem === null ||
                item.discMaxItem === null ||
                item.discPerRate === null ||
                isNaN(item.discMinItem) ||
                isNaN(item.discMaxItem) ||
                isNaN(item.discPerRate) ||
                item.discMinItem <= 0 ||
                item.discMaxItem <= 0 ||
                item.discPerRate <= 0
            );
        });

        if (hasInvalidData) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        dispatch(showLoading());

        try {
            const result = await DiscountService.saveOrUpdateDiscount(formattedResponse, empId);
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            window.location.reload();
        } catch (error) {
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        }
        dispatch(unLoading());
    };


    const formatDateTime = (dateString) => {
        const date = new Date(dateString);
        if (isNaN(date)) return '-';

        return date.toLocaleDateString('th-TH', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
        });
    };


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
                จัดการข้อมูลส่วนลด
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
                เพิ่มข้อมูลส่วนลด
            </Typography>
            <Grid mt={3}>
                <Grid item xs={4} md={4}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel id="label-select-company" variant="subtitle1">
                                รอบสัญญาบริษัท
                            </InputLabel>
                            <Select
                                labelId="label-select-company"
                                id="select-company"
                                value={selectedContract}
                                label="Company"
                                required
                                error={isSubmitted && selectedContract === '-1'}
                                onChange={handleCompanyChange}
                                fullWidth
                            >
                                <MenuItem value="-1">กรุณาเลือก</MenuItem>
                                {contractData.map((con) => (
                                    <MenuItem key={con.contractId} value={con.contractId}>
                                        {con.company.companyName} ({formatDateTime(con.contractStart)} - {formatDateTime(con.contractEnd)})
                                    </MenuItem>
                                ))}
                            </Select>
                            {isSubmitted && selectedContract === '-1' && (
                                <FormHelperText error>กรุณาเลือกรอบสัญญาบริษัท</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
                {selectedContract != -1 &&
                    lots.map((lot) => (
                        <React.Fragment key={lot.lotNo}>
                            <Grid item xs={12} md={12}>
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
                                    เพิ่มข้อมูลรอบที่ {lot.lotNo}
                                </Typography>
                            </Grid>
                            {lot.sequences.map((seq) => (
                                <React.Fragment key={seq.discSeqId}>
                                    <Box sx={{
                                        border: '1px solid #B0B0B0',
                                        borderRadius: '8px',
                                        backgroundColor: '#F9F9F9',
                                        padding: '1rem',
                                        marginBottom: '1rem'
                                    }}
                                    >
                                        <Grid item xs={12} md={12}>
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
                                                จำนวนการสั่งสินค้าในรอบที่ {lot.lotNo} ครั้งที่ {seq.discSeqId / 10}
                                            </Typography>
                                        </Grid>
                                        <Grid container spacing={2}>
                                            <Grid item lg={3} md={3} sx={12}>
                                                <Box p={2} component="form">
                                                    <TextField
                                                        margin="normal"
                                                        id={`min-item-${lot.lotNo}-${seq.discSeqId}`}
                                                        label={`ลำดับที่เริ่มต้น`}
                                                        name={`min-item-${lot.lotNo}-${seq.discSeqId}`}
                                                        autoComplete="off"
                                                        variant="standard"
                                                        fullWidth
                                                        value={seq.discMinItem || ''}
                                                        required
                                                        error={isSubmitted && !seq.discMinItem}
                                                        helperText={isSubmitted && !seq.discMinItem ? "กรุณากรอก Min Item" : ""}
                                                        onChange={(e) => handleSequenceChange(lot.lotNo, seq.discSeqId, 'discMinItem', e.target.value)}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item lg={3} md={3} sx={12}>
                                                <Box p={2} component="form">
                                                    <TextField
                                                        margin="normal"
                                                        id={`max-item-${lot.lotNo}-${seq.discSeqId}`}
                                                        label={`ลำดับที่สิ้นสุด`}
                                                        name={`max-item-${lot.lotNo}-${seq.discSeqId}`}
                                                        autoComplete="off"
                                                        variant="standard"
                                                        fullWidth
                                                        value={seq.discMaxItem || ''}
                                                        required
                                                        error={isSubmitted && !seq.discMaxItem}
                                                        helperText={isSubmitted && !seq.discMaxItem ? "กรุณากรอก Max Item" : ""}
                                                        onChange={(e) => handleSequenceChange(lot.lotNo, seq.discSeqId, 'discMaxItem', e.target.value)}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item lg={3} md={3} sx={12}>
                                                <Box p={2} component="form">
                                                    <TextField
                                                        margin="normal"
                                                        id={`disc-rate-${lot.lotNo}-${seq.discSeqId}`}
                                                        label={`ส่วนลด (%)`}
                                                        name={`disc-rate-${lot.lotNo}-${seq.discSeqId}`}
                                                        autoComplete="off"
                                                        variant="standard"
                                                        fullWidth
                                                        value={seq.discPerRate || ''}
                                                        required
                                                        error={isSubmitted && !seq.discPerRate}
                                                        helperText={isSubmitted && !seq.discPerRate ? "กรุณากรอก Disc. Rate (%)" : ""}
                                                        onChange={(e) => handleSequenceChange(lot.lotNo, seq.discSeqId, 'discPerRate', e.target.value)}
                                                    />
                                                </Box>
                                            </Grid>
                                            <Grid item lg={3} md={3} sx={12}>
                                                <Box p={4} component="form">
                                                    <Button
                                                        variant="contained"
                                                        color="error"
                                                        startIcon={<DeleteIcon />}
                                                        sx={{ width: '200px', borderRadius: "10px" }}
                                                        onClick={() => removeSequence(lot.lotNo, seq.discSeqId)}
                                                    >
                                                        ลบการเพิ่มข้อมูลรอบที่ {lot.lotNo} ครั้งที่ {seq.discSeqId / 10}
                                                    </Button>
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </React.Fragment>
                            ))}
                            <Grid item xs={12}>
                                <Grid container spacing={2}>
                                    <Grid item xs={12} sm={6} md={6} lg={4}>
                                        <Box p={2}>
                                            <Button
                                                variant="contained"
                                                color="primary"
                                                onClick={() => addSequence(lot.lotNo)}
                                                sx={{
                                                    width: { xs: '100%', sm: '300px' },
                                                    borderRadius: "10px"
                                                }}
                                            >
                                                เพิ่มข้อมูลจำนวนการสั่งสินค้ารอบที่ {lot.lotNo}
                                            </Button>
                                        </Box>
                                    </Grid>
                                    <Grid item xs={12} sm={6} md={6} lg={4}>
                                        <Box p={2}>
                                            <Button
                                                variant="contained"
                                                color="error"
                                                startIcon={<DeleteIcon />}
                                                onClick={() => removeLot(lot.lotNo)}
                                                sx={{
                                                    width: { xs: '100%', sm: '300px' },
                                                    borderRadius: "10px"
                                                }}
                                            >
                                                ลบการเพิ่มข้อมูลรอบที่ {lot.lotNo}
                                            </Button>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Grid>

                        </React.Fragment>
                    ))}
                {selectedContract != -1 && (
                    <Grid item xs={12} md={12}>
                        <Box p={2}>
                            <Button variant="contained" color="primary" onClick={addLot}
                                sx={{ width: '200px', borderRadius: "10px" }}>
                                เพิ่มข้อมูลรอบการสั่งสินค้า
                            </Button>
                        </Box>
                    </Grid>
                )}
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5 }}>
                <Button variant="contained" sx={{ width: '200px', borderRadius: "10px" }}
                    onClick={handleSaveNewDiscountRate}
                >
                    Save
                </Button>
            </Box>
        </TableContainer>
    )
}

export default AddDiscountRate;