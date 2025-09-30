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
    FormGroup,
    InputLabel,
    Collapse,
    Alert
} from "@mui/material";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from "@mui/icons-material/Edit";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import DiscountService from "../../../../services/DiscountService";
import AlertService from "../../../../services/AlertService";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import Swal from "sweetalert2";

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

const DiscountRateData = (props) => {
    const [open, setOpen] = useState(false);
    const [empId, setEmpId] = useState("");
    const row = props.data;

    const [discId, setDiscId] = useState("");
    const [minItem, setMinItem] = useState("");
    const [maxItem, setMaxItem] = useState("");
    const [rate, setRate] = useState(0);

    const [open2, setOpen2] = useState(false);
    const handleOpen = () => setOpen2(true);
    const handleClose = () => setOpen2(false);
    const dispatch = useDispatch();
    const [isSubmitted, setIsSubmitted] = useState(false);

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    const handleEditDiscountRate = (row) => {
        dispatch(showLoading());
        setDiscId(row.discId);
        setMinItem(row.discMinItem);
        setMaxItem(row.discMaxItem);
        setRate(row.discPerRate);

        handleOpen();
        dispatch(unLoading());
    };

    const handleUpdateDiscountRate = async () => {
        setIsSubmitted(true);

        if (!minItem || !maxItem || !rate) {
            return;
        }
        dispatch(showLoading());
        let datas = [{
            discId: discId,
            discMinItem: minItem,
            discMaxItem: maxItem,
            discPerRate: rate,
        }];
        let result = await DiscountService.saveOrUpdateDiscount(datas, empId).catch((error) => {
            handleClose();
            if (error?.status === 401) {
                return null;
            } else {
                AlertService.showMessageError(error.message);
                return null;
            }
        });
        if (result) {
            handleClose();
            AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
            window.location.reload();
        }
        dispatch(unLoading());
    }

    const handleCancelDiscountRate = async (row, checked) => {
        const active = checked ? 1 : 0;
        const data = {
            discId: row.discId,
            active: active,
        };
        dispatch(showLoading());
        let result = await DiscountService.updateActive(data, empId).catch(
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
            if (active === "1") {
                AlertService.showMessageSuccess("ปิดการใช้งานเรียบร้อยแล้ว");
            } else {
                AlertService.showMessageSuccess("เปิดการใช้งานเรียบร้อยแล้ว");
            }
        }
        dispatch(unLoading());
    };

    const handleDeleteDiscountRate = async (row) => {
        Swal.fire({
            icon: "question",
            title: "คุณแน่ใจใช่หรือไม่?",
            text: `คุณแน่ใจว่าต้องการลบข้อมูลของอัตราส่วนลดของสินค้า Min Item : ${row.discMinItem} And Mix Item : ${row.discMaxItem} And Disc. Rate(%) : ${row.discPerRate} โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
            showCancelButton: true,
            confirmButtonText: "ยืนยัน",
            confirmButtonColor: "#003F51",
            cancelButtonText: "ยกเลิก",
        }).then(async (result) => {
            if (result.isConfirmed) {
                console.log(empId)
                dispatch(showLoading());
                let result = await DiscountService.deleteDiscount(row.discId, empId).catch(
                    (error) => {
                        if (error?.status === 401) {
                            return null;
                        } else {
                            AlertService.showMessageErrorAPI(error);
                            return null;
                        }
                    }
                );
                if (result === "success") {
                    Swal.fire({
                        title: "Success",
                        text: "ลบข้อมูลสำเร็จ",
                        icon: "success",
                        confirmButtonText: "OK",
                    }).then((result) => {
                        if (result.isConfirmed) {
                            window.location.reload();
                        }
                    });
                }
            }
            dispatch(unLoading());
        });
    };

    const formatDateTime = (dateString) => {
        const date = new Date(dateString);
        if (isNaN(date)) return '-';

        return date.toLocaleDateString('en-GB', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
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
                <StyledTableCell2 align="center">{row.contractId}</StyledTableCell2>
                <StyledTableCell2 align="center">{row.company.companyName} ({row.company.customerSAP})</StyledTableCell2>
                <StyledTableCell2 align="center">{formatDateTime(row.contractStart)}</StyledTableCell2>
                <StyledTableCell2 align="center">{formatDateTime(row.contractEnd)}</StyledTableCell2>
                <StyledTableCell2 align="center">{Number(row.totalQty).toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}</StyledTableCell2>
               <StyledTableCell2 align="center">
                {row.totalPerRate && row.totalPerRate !== 0
                    ? `${row.totalPerRate} %`
                    : 'ยังไม่มีการคำนวณส่วนลด'}
                </StyledTableCell2>
            </TableRow>
            <TableRow>
                <TableCell
                    style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
                    colSpan={8}
                >
                    <Collapse in={open} timeout="auto" unmountOnExit>
                        <Box sx={{ margin: 1, mb: 2 }}>
                            <Typography variant="h6" fontWeight={600} fontSize='16px' color="primary" mb={2}>รายการส่วนลด</Typography>
                            <Table size="small" aria-label="discount-rates">
                                <TableHead>
                                    <TableRow>
                                        <StyledTableCell align="center">ID</StyledTableCell>
                                        <StyledTableCell align="center">ลำดับที่</StyledTableCell>
                                        <StyledTableCell align="center">รอบที่สัญญา</StyledTableCell>
                                        <StyledTableCell align="center">ลำดับที่เริ่มต้น</StyledTableCell>
                                        <StyledTableCell align="center">ลำดับที่สิ้นสุด</StyledTableCell>
                                        <StyledTableCell align="center">ส่วนลด (%)</StyledTableCell>
                                        <StyledTableCell align="center">สถานะ</StyledTableCell>
                                        <StyledTableCell align="center">แก้ไข</StyledTableCell>
                                        <StyledTableCell align="center">ลบ</StyledTableCell>
                                    </TableRow>
                                </TableHead>
                                <TableBody>
                                    {row.discountRate && row.discountRate.length > 0 ? (
                                        row.discountRate.map((row, idx) => (
                                            <TableRow key={row.discId}>
                                                <StyledTableCell align="center">{idx + 1}</StyledTableCell>
                                                <StyledTableCell align="center">{row.discSeqId}</StyledTableCell>
                                                <StyledTableCell align="center">{row.discSeqCycle}</StyledTableCell>
                                                <StyledTableCell align="center">{row.discMinItem}</StyledTableCell>
                                                <StyledTableCell align="center">{row.discMaxItem}</StyledTableCell>
                                                <StyledTableCell align="center">{row.discPerRate}</StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <Switch
                                                        defaultChecked={row.active == 1 ? true : false}
                                                        inputProps={{ "aria-label": "controlled" }}
                                                        color="primary"
                                                        onChange={(e) => handleCancelDiscountRate(row, e.target.checked)}
                                                    />
                                                </StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <IconButton
                                                        aria-label="edit"
                                                        color="secondary"
                                                        onClick={() => handleEditDiscountRate(row)}
                                                    >
                                                        <EditIcon />
                                                    </IconButton>
                                                </StyledTableCell>
                                                <StyledTableCell align="center">
                                                    <IconButton
                                                        aria-label="delete"
                                                        color="error"
                                                        onClick={() => handleDeleteDiscountRate(row)}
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
                                                    Discount rate Not Found.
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
                    <Typography id="modal-modal-title" variant="h6" component="h2" fontWeight={600}>
                        แก้ไขข้อมูลอัตราส่วนลดของสินค้า
                    </Typography>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            ลำดับที่เริ่มต้น *
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="minItem"
                            name="minItem"
                            autoComplete="minItem"
                            variant="standard"
                            fullWidth
                            value={minItem}
                            required
                            error={isSubmitted && !minItem}
                            helperText={isSubmitted && !minItem ? "กรุณากรอก Min Item" : ""}
                            onChange={(e) => setMinItem(e.target.value)}
                        />
                    </FormGroup>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            ลำดับที่สิ้นสุด *
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="maxItem"
                            name="maxItem"
                            autoComplete="maxItem"
                            variant="standard"
                            fullWidth
                            value={maxItem}
                            required
                            error={isSubmitted && !maxItem}
                            helperText={isSubmitted && !maxItem ? "กรุณากรอก Max Item" : ""}
                            onChange={(e) => setMaxItem(e.target.value)}
                        />
                    </FormGroup>
                    <br />
                    <FormGroup>
                        <InputLabel
                            id="label-select-role"
                            variant="subtitle1"
                            sx={{ color: "#5757ce" }}
                        >
                            ส่วนลด (%) *
                        </InputLabel>
                        <TextField
                            margin="normal"
                            id="rate"
                            name="rate"
                            autoComplete="rate"
                            variant="standard"
                            fullWidth
                            value={rate}
                            required
                            error={isSubmitted && !rate}
                            helperText={isSubmitted && !rate ? "กรุณากรอก Disc.Rate (%)" : ""}
                            onChange={(e) => setRate(e.target.value)}
                        />
                    </FormGroup>
                    <br></br>
                    <Button
                        variant="contained"
                        sx={{ float: "right" }}
                        onClick={handleUpdateDiscountRate}
                    >
                        Save
                    </Button>
                </Box>
            </Modal>
        </React.Fragment>
    );
};

export default DiscountRateData;
