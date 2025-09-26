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
  IconButton,
  Modal,
  FormControlLabel,
  Checkbox,
  Icon,
  Switch,
  TablePagination,
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ColorHexService from "../../../../services/ColorHexService";
import AlertService from "../../../../services/AlertService";
import Swal from "sweetalert2";
import AddColorHex from "./AddColorHex";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";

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

const ColorHex = () => {
  const [empId, setEmpId] = useState("");
  const [colorId, setColorId] = useState("");
  const [colorHexData, setColorHexData] = useState([]);
  const [colorGroup, setColorGroup] = useState("");
  const [colorNameTh, setColorNameTh] = useState("");
  const [colorNameEn, setColorNameEn] = useState("");
  const [colorCode, setColorCode] = useState("");
  const [colorCodeHex, setColorCodeHex] = useState("");
  const [isIso, setIsIso] = useState(false);
  const [flagDel, setFlagDel] = useState(0);

  const [pageNo, setPageNo] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const [open, setOpen] = useState(false);
  const handleOpen = (colhex) => setOpen(true);
  const handleClose = () => setOpen(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setColorId(localStorage.getItem("colorId"));
    setEmpId(localStorage.getItem("empId"));
  }, []);

  useEffect(() => {
    getColorHexData(pageNo, rowsPerPage, searchQuery, empId);
  }, [pageNo, rowsPerPage, searchQuery, empId]);

  const getColorHexData = async (pageNo, rowsPerPage, searchQuery) => {
    if (searchQuery.length == 0 || searchQuery.length >= 3) {
      dispatch(showLoading());
      let result = await ColorHexService.getColorHexData(
        pageNo,
        rowsPerPage,
        searchQuery
      ).catch((error) => {
        if (error?.status === 401) {
          return null;
        } else {
          AlertService.showMessageError(error.message);
          return null;
        }

      });
      setColorHexData(result.colorHexList);
      setTotalCount(result.total);
      dispatch(unLoading());
    }
  };

  const handleChangePage = (event, newPage) => {
    setPageNo(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPageNo(0);
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
    setPageNo(0);
  };

  const handleSaveNewColorHex = async () => {
    setIsSubmitted(true);

    if (!colorGroup || !colorCode || !colorCodeHex) {
      return;
    } else if (colorGroup.trim().length == 0 || colorCode.trim().length == 0 || colorCodeHex.trim().length == 0) {
      return;
    }

    let datas = {
      colorId: colorId,
      colorGroup: colorGroup,
      colorNameTh: colorNameTh,
      colorNameEn: colorNameEn,
      colorCode: colorCode,
      colorCodeHex: colorCodeHex,
      isIso: isIso,
      flagDel: flagDel,
    };

    dispatch(showLoading());

    let result = await ColorHexService.saveOrUpdateColorHex(datas, empId).catch(
      (error) => {
        if (error?.status === 401) {
          return null;
        } else {
          AlertService.showMessageError(error.message);
          return null;
        }

      }
    );
    if (result) {
      handleClose();
      Swal.fire({
        title: "Success",
        text: "แก้ไขข้อมูลสำเร็จแล้ว",
        icon: "success",
        confirmButtonText: "OK",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/setting/colorHex', { state: { refresh: true } });
          window.location.reload();
        }
      });
    } else {
      handleClose();
    }
    dispatch(unLoading());
  };

  const handleEditColorHex = (colhex) => {
    dispatch(showLoading());
    setColorId(colhex.colorId);
    setColorGroup(colhex.colorGroup);
    setColorNameTh(colhex.colorNameTh);
    setColorNameEn(colhex.colorNameEn);
    setColorCode(colhex.colorCode);
    setColorCodeHex(colhex.colorCodeHex);
    setIsIso(colhex.isIso);
    setFlagDel(colhex.flagDel);
    dispatch(showLoading());
    handleOpen();
    dispatch(unLoading());
  };

  const handleCancelColorHex = async (colhex, checked) => {
    const flagDel = checked ? "0" : "1";
    const data = {
      colorId: colhex.colorId,
      flagDel: flagDel,
    };

    dispatch(showLoading());

    let result = await ColorHexService.updateFlagDel(data, empId).catch(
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

  const handleDeleteColorHex = async (colhex) => {
    Swal.fire({
      icon: "warning",
      title: "คุณแน่ใจใช่หรือไม่?",
      html: `ต้องการลบข้อมูลของ <strong>สี${colhex.colorNameTh} (${colhex.colorCodeHex})</strong> </br>โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      confirmButtonColor: "#003F51",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        dispatch(showLoading());
        let result = await ColorHexService.deleteColorHex(
          colhex.colorId,
          empId
        ).catch((error) => {
          if (error?.status === 401) {
            return null;
          } else {
            AlertService.showMessageError(error.message);
            return null;
          }

        });
        if (result === "success") {
          Swal.fire({
            title: "Success",
            text: "ลบข้อมูลสำเร็จ",
            icon: "success",
            confirmButtonText: "OK",
          }).then((result) => {
            if (result.isConfirmed) {
              navigate('/setting/colorHex', { state: { refresh: true } });
              window.location.reload();
            }
          });
        }
      }
      dispatch(unLoading());
    });
  };

  return (
    <Grid
      container
      lg={12}
      md={12}
      sm={12}
      xs={12}
      sx={{ marginTop: "2rem", backgroundColor: "#F5F5F5" }}
      alignItems="center"
      justifyContent="center"
    >
      <Grid item lg={8} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs aria-label="breadcrumb" sx={{ padding: "1rem" }}>
          <Link underline="hover" color="primary.main" href="#">
            Settings
          </Link>
          <Typography color="primary.main">Color Hex</Typography>
        </Breadcrumbs>
        <AddColorHex />
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "1rem" }}
        >
          <Grid container spacing={2} mt={1}>
            <Grid item xs={8} md={8}>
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
                Manage Color (Hex)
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
                จัดการข้อมูลรหัสสี (HEX)
              </Typography>
            </Grid>
            <Grid item xs={4} md={4}>
              <Box display="flex" justifyContent="flex-end" mb={2}>
                <TextField
                  label="ค้นหา 3 ตัวอักษรขึ้นไป"
                  variant="outlined"
                  margin="normal"
                  value={searchQuery}
                  onChange={handleSearch}
                  sx={{ width: "300px" }}
                />
              </Box>
            </Grid>
          </Grid>

          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <StyledTableCell align="center">#</StyledTableCell>
                <StyledTableCell align="center">ชื่อกลุ่มสี</StyledTableCell>
                <StyledTableCell align="center">
                  รายละเอียดสี (TH)
                </StyledTableCell>
                <StyledTableCell align="center">
                  รายละเอียดสี (EN)
                </StyledTableCell>
                <StyledTableCell align="center">รหัสสี</StyledTableCell>
                <StyledTableCell align="center">รหัสสี (HEX)</StyledTableCell>
                <StyledTableCell align="center">ISO</StyledTableCell>
                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                <StyledTableCell align="center">ลบ</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {colorHexData.map((colhex) => (
                <TableRow
                  key={colhex.colorId}
                  sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                >
                  <TableCell align="center">
                    <Icon
                      sx={{
                        border: 2,
                        bgcolor: colhex.colorCodeHex,
                        borderColor: "black",
                        borderRadius: 10,
                      }}
                    ></Icon>
                  </TableCell>
                  <TableCell align="center">{colhex.colorGroup}</TableCell>
                  <TableCell align="center">{colhex.colorNameTh}</TableCell>
                  <TableCell align="center">{colhex.colorNameEn}</TableCell>
                  <TableCell align="center">{colhex.colorCode}</TableCell>
                  <TableCell align="center">{colhex.colorCodeHex}</TableCell>
                  <TableCell align="center">
                    <Checkbox
                      defaultChecked={colhex.isIso == 1 ? true : false}
                      inputProps={{ "aria-label": "controlled" }}
                      color="primary"
                      disabled
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      aria-label="edit"
                      color="secondary"
                      onClick={() => handleEditColorHex(colhex)}
                    >
                      <EditIcon />
                    </IconButton>
                  </TableCell>
                  <TableCell align="center">
                    <Switch
                      defaultChecked={colhex.flagDel == 0 ? true : false}
                      inputProps={{ "aria-label": "controlled" }}
                      color="primary"
                      onChange={(e) =>
                        handleCancelColorHex(colhex, e.target.checked)
                      }
                    />
                  </TableCell>
                  <TableCell align="center">
                    <IconButton
                      aria-label="delete"
                      color="error"
                      onClick={() => handleDeleteColorHex(colhex)}
                    >
                      <DeleteIcon />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[10, 20, 50, 100]}
            component="div"
            count={totalCount}
            rowsPerPage={rowsPerPage}
            page={pageNo}
            onPageChange={handleChangePage}
            onRowsPerPageChange={handleChangeRowsPerPage}
          />
        </TableContainer>
        <Modal
          open={open}
          onClose={handleClose}
          aria-labelledby="modal-modal-title"
          aria-describedby="modal-modal-description"
        >
          <Box sx={modalStyle}>
            <Typography id="modal-modal-title" variant="h6" component="h2">
              แก้ไขข้อมูลรหัสสี (HEX)
            </Typography>
            <br />
            <Icon
              sx={{
                border: 2,
                bgcolor: colorCodeHex,
                borderColor: "black",
                borderRadius: 10,
              }}
            ></Icon>
            <br />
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
            <br />
            <TextField
              margin="normal"
              id="colorNameTh"
              label="รายละเอียดสี (TH)"
              name="colorNameTh"
              autoComplete="colorNameTh"
              variant="standard"
              fullWidth
              value={colorNameTh}
              onChange={(e) => setColorNameTh(e.target.value)}
              inputProps={{ maxLength: 255 }}
            />
            <TextField
              margin="normal"
              id="colorNameEn"
              label="รายละเอียดสี (EN)"
              name="colorNameEn"
              autoComplete="colorNameEn"
              variant="standard"
              fullWidth
              value={colorNameEn}
              onChange={(e) => setColorNameEn(e.target.value)}
              inputProps={{ maxLength: 255 }}
            />
            <br />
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
            <TextField
              required
              error={isSubmitted && (!colorCodeHex || colorCodeHex.trim().length == 0)}
              helperText={isSubmitted && (!colorCodeHex || colorCodeHex.trim().length == 0) ? "กรุณากรอกรหัสสี(HEX)" : ""}
              margin="normal"
              id="colorCodeHex"
              label="รหัสสี (HEX)"
              name="colorCodeHex"
              autoComplete="colorCodeHex"
              variant="standard"
              fullWidth
              value={colorCodeHex}
              onChange={(e) => setColorCodeHex(e.target.value)}
              inputProps={{ maxLength: 7 }}
            />
            <FormControlLabel
              control={<Checkbox defaultChecked={isIso == 1 ? true : false} />}
              label="ISO"
              onChange={(e) => setIsIso(e.target.checked)}
            />
            <br />
            <Button
              variant="contained"
              color="error"
              sx={{ float: "right" }}
              onClick={handleClose}
            >
              Close
            </Button>
            &nbsp;&nbsp;&nbsp;
            <Button
              variant="contained"
              sx={{ float: "right", marginRight: 2 }}
              onClick={handleSaveNewColorHex}
            >
              Save
            </Button>
          </Box>
        </Modal>
      </Grid>
    </Grid>
  );
};

export default ColorHex;
