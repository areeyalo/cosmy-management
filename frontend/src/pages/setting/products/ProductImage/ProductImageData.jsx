import React, { useEffect, useState } from "react";
import {
  Grid,
  Box,
  Button,
  TableRow,
  Typography,
  TextField,
  IconButton,
  Modal,
  Switch,
  Card,
  CardMedia,
  FormGroup,
  Select,
  MenuItem,
  InputLabel,
  FormHelperText,
  Icon,
  Checkbox,
  Collapse,
  Table,
  TableBody,
  TableHead,
  Alert,
  FormControlLabel,
  Tooltip
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ProductImageService from "../../../../services/ProductImageService";
import ProductService from "../../../../services/ProductService";
import AlertService from "../../../../services/AlertService";
import Swal from "sweetalert2";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import ColorHexService from "../../../../services/ColorHexService";

const CardItem = styled(Card)({
  minWidth: '200px',
  maxWidth: '300px',
});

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

const StyledTableCell2 = styled(TableCell)(({ theme }) => ({
  [`&.${tableCellClasses.body}`]: {
    fontWeight: "bold",
    backgroundColor: '#f7f7f7',
    borderBottom: '0.2px solid rgba(0, 0, 0, 0.2)',
  },
}));

const ProductImageData = (props) => {
  const [productData, setProductData] = useState([]);
  const [colorHexData, setColorHexData] = useState([]);
  const [selectedProduct, setSelectedProduct] = React.useState("-1");
  const [selectedColorHex, setSelectedColorHex] = React.useState("-1");

  const [productImageData, setProductImageData] = useState([]);
  const [empId, setEmpId] = useState("");
  const [imageId, setImageId] = useState("");
  const [productId, setProductId] = useState("");
  const [imageNo, setImageNo] = useState("");
  const [fileName, setFileName] = useState("");
  const [filePath, setFilePath] = useState("");
  const [flagDel, setFlagDel] = useState(0);
  const [imageHead, setImageHead] = useState(0);
  const [colorCode, setColorCode] = useState("");
  const [hexColorCode, setHexColorCode] = useState("");
  const row = props.data;

  const [pageNo, setPageNo] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const [open, setOpen] = useState(false);
  const [open2, setOpen2] = useState(false);
  const handleOpen = () => setOpen2(true);
  const handleClose = () => setOpen2(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setImageId(localStorage.getItem("imageId"));
    setEmpId(localStorage.getItem("empId"));
  }, []);

  useEffect(() => {

  }, []);

  const getProductImageData = async () => {
    dispatch(showLoading());
    let result = await ProductImageService.getProductImageData().catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });
    setProductImageData(result.imageList);
    setTotalCount(result.total);
    dispatch(unLoading());
  };


  const handleProductChange = (event) => {
    setSelectedProduct(event.target.value);
  };

  const getProductData = async () => {
    dispatch(showLoading());
    let result = await ProductService.getAllProductData().catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });
    setProductData(result);
    dispatch(unLoading());
  };

  const handleColorHexChange = (event) => {
    setSelectedColorHex(event.target.value);
  };

  useEffect(() => {
    getProductData();
    getColorHexData();
  }, []);

  const getColorHexData = async () => {
    dispatch(showLoading());
    let result = await ColorHexService.getAllColorHexData().catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });
    setColorHexData(result);
    dispatch(unLoading());
  };

  const handleChangeImageHead = async () => {
    setIsSubmitted(true);

    if (!fileName || !filePath) {
      return;
    } else if (fileName.trim().length == 0 || filePath.trim().length == 0) {
      return;
    }

    let datas = {
      imageId: imageId,
      productId: productId,
      imageNo: imageNo,
      fileName: fileName,
      filePath: filePath,
      flagDel: flagDel,
      imageHead: imageHead,
      colorCode: colorCode,
      hexColorCode: hexColorCode,
    };

    dispatch(showLoading());

    let result = await ProductImageService.updateFlagHeadProductImage(datas, empId).catch(
      (error) => {
        AlertService.showMessageError(error.message);
        return;
      }
    );
    if (result) {
      handleClose();
      Swal.fire({
        title: "Success",
        text: "แก้ไขข้อมูลสำเร็จ",
        icon: "success",
        confirmButtonText: "OK",
      }).then((result) => {
        if (result.isConfirmed) {
          navigate('/setting/productImage', { state: { refresh: true } });
          window.location.reload();
        }
      });
    } else {
      handleClose();
    }

    dispatch(unLoading());
  };

  const handleEditProductImage = (images) => {
    dispatch(showLoading());

    setImageId(images.imageId);
    setProductId(images.productId);
    setSelectedProduct(images.productId);
    setImageNo(images.imageNo);
    setFileName(images.fileName);
    setFilePath(images.filePath);
    setFlagDel(images.flagDel);
    setImageHead(images.imageHead);
    setColorCode(images.colorCode);
    setSelectedColorHex(images.colorCode);
    setHexColorCode(images.hexColorCode);

    dispatch(showLoading());
    handleOpen();
    dispatch(unLoading());
  };

  const handleCancelProductImage = async (images, checked) => {
    const flagDel = checked ? "0" : "1";
    const data = {
      imageId: images.imageId,
      flagDel: flagDel,
    };

    dispatch(showLoading());

    let result = await ProductImageService.updateFlagDel(data, empId).catch(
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

  const handleDeleteAllImage = async (images) => {
    Swal.fire({
      icon: "warning",
      title: "คุณแน่ใจใช่หรือไม่?",
      html: `ต้องการลบ<b style= 'color : #cc0000;'>รูปภาพทั้งหมด</b>ของ <strong>สินค้า ${images.productName}</strong> </br>โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      confirmButtonColor: "#003F51",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        dispatch(showLoading());
        let result = await ProductImageService.deleteProductImageAll(
          images.productId,
          images.colorCode,
          empId
        ).catch((error) => {
          AlertService.showMessageErrorAPI(error);
          return;
        });
        if (result === "success") {
          Swal.fire({
            title: "Success",
            text: "ลบข้อมูลสำเร็จ",
            icon: "success",
            confirmButtonText: "OK",
          }).then((result) => {
            if (result.isConfirmed) {
              navigate('/setting/productImage', { state: { refresh: true } });
              window.location.reload();
            }
          });
        }
      }
      dispatch(unLoading());
    });
  };

  const handleDeleteImage = async (images) => {
    Swal.fire({
      icon: "warning",
      title: "คุณแน่ใจใช่หรือไม่?",
      html: `ต้องการลบรูปของ <strong>สินค้า ${images.productName} (${images.fileName})</strong> </br>โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      confirmButtonColor: "#003F51",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        dispatch(showLoading());
        let result = await ProductImageService.deleteProductImage(
          images.imageId,
          empId
        ).catch((error) => {
          AlertService.showMessageErrorAPI(error);
          return;
        });
        if (result === "success") {
          Swal.fire({
            title: "Success",
            text: "ลบข้อมูลสำเร็จ",
            icon: "success",
            confirmButtonText: "OK",
          }).then((result) => {
            if (result.isConfirmed) {
              navigate('/setting/productImage', { state: { refresh: true } });
              window.location.reload();
            }
          });
        }
      }
      dispatch(unLoading());
    });
  };

  return (
    <React.Fragment>
      <TableRow
        key={row.imageId}
        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
      >
        <StyledTableCell2>
          <Tooltip title='Display Other Images'>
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
          </Tooltip>
        </StyledTableCell2>
        <StyledTableCell2 align="center">
          <CardMedia
            component="img"
            image={row.filePath}
            sx={{
              objectFit: "scale-down",
              maxHeight: "100px",
              width: "100%"
            }}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = "../assets/images/products/noimage.jpg";
            }}
          />
        </StyledTableCell2>
        <StyledTableCell2 align="center">
          {row.colorCode}<br />
          <Icon
            sx={{
              border: 2,
              bgcolor: row.hexColorCode,
              borderColor: "black",
              borderRadius: 10,
            }}
          ></Icon>
        </StyledTableCell2>
        <StyledTableCell2 align="center">{row.productName}</StyledTableCell2>
        <StyledTableCell2 align="center">{row.fileName}</StyledTableCell2>
        <StyledTableCell2 align="center">
          <Checkbox
            defaultChecked={row.imageHead == 1 ? true : false}
            inputProps={{ "aria-label": "controlled" }}
            color="primary"
            disabled
          />
        </StyledTableCell2>
        <StyledTableCell2 align="center">
          <IconButton
            aria-label="delete"
            color="error"
            onClick={() => handleDeleteAllImage(row)}
          >
            <DeleteIcon />
          </IconButton>
        </StyledTableCell2>
      </TableRow>
      <TableRow>
        <TableCell
          style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
          colSpan={7}
        >
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1, mt: 2 }}>
              <Typography variant="h6" fontWeight={600} color="#2A3547">Manage Other Images</Typography>
              <Typography variant="h7" color="#9b9b9b">จัดการรูปภาพสินค้าอื่นๆ</Typography>
              <Table aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <StyledTableCell align="center"></StyledTableCell>
                    <StyledTableCell align="center"></StyledTableCell>
                    <StyledTableCell align="center">Name</StyledTableCell>
                    <StyledTableCell align="center">Head</StyledTableCell>
                    <StyledTableCell align="center">ตั้งค่ารูปภาพหลัก</StyledTableCell>
                    <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                    <StyledTableCell align="center">ลบ</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {row.otherImages && row.otherImages.length > 0 ? (
                    row.otherImages.map((oi, idx) => (
                      <TableRow
                        key={oi.imageId}
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        <StyledTableCell align="center">{idx + 1}</StyledTableCell>
                        <StyledTableCell align="center">
                          <CardMedia
                            component="img"
                            image={oi.filePath}
                            sx={{
                              objectFit: "scale-down",
                              maxHeight: "100px",
                              width: "100%"
                            }}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = "../assets/images/products/noimage.jpg";
                            }}
                          />
                        </StyledTableCell>

                        <StyledTableCell align="center">{oi.fileName}</StyledTableCell>
                        <StyledTableCell align="center">
                          <Checkbox
                            defaultChecked={oi.imageHead == 1 ? true : false}
                            inputProps={{ "aria-label": "controlled" }}
                            color="primary"
                            disabled
                          />
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <IconButton
                            aria-label="edit"
                            color="secondary"
                            onClick={() => handleEditProductImage(oi)}
                          >
                            <EditIcon />
                          </IconButton>
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <Switch
                            defaultChecked={oi.flagDel == 0 ? true : false}
                            inputProps={{ "aria-label": "controlled" }}
                            color="primary"
                            onChange={(e) => handleCancelProductImage(oi, e.target.checked)}
                          />
                        </StyledTableCell>
                        <StyledTableCell align="center">
                          <IconButton
                            aria-label="delete"
                            color="error"
                            onClick={() => handleDeleteImage(oi)}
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
                          Other Image Not Found.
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
            ตั้งค่ารูปภาพหลัก
          </Typography>
          <br />
          <Grid container spacing={2}>
            <Grid item xs={12} md={12}>
              <FormGroup>
                <FormControlLabel
                  control={<Checkbox defaultChecked={imageHead == 1 ? true : false} />}
                  label="รูปภาพหลัก"
                  onChange={(e) => setImageHead(e.target.checked)}
                />
              </FormGroup>
            </Grid>
            <Grid item xs={12} md={12}>
              <FormGroup>
                <InputLabel
                  id="label-select-product"
                  variant="subtitle1"
                >
                  ประเภทสินค้า
                </InputLabel>
                <Select
                  disabled
                  labelId="label-select-product"
                  id="select-product"
                  value={selectedProduct}
                  label="Product"
                  onChange={handleProductChange}
                  fullWidth
                  required
                  error={isSubmitted && selectedProduct === '-1'}
                >
                  <MenuItem value="-1">กรุณาเลือก</MenuItem>
                  {productData.map((pd) => (
                    <MenuItem value={pd.productId}>{pd.productName}</MenuItem>
                  ))}
                </Select>
                {isSubmitted && selectedProduct === '-1' && (
                  <FormHelperText error>กรุณาเลือกสินค้า</FormHelperText>
                )}
              </FormGroup>
            </Grid>
            <Grid item xs={12} md={12}>
              <FormGroup>
                <InputLabel
                  id="label-select-colorHex"
                  variant="subtitle1"
                >
                  สี
                </InputLabel>
                <Select
                  disabled
                  labelId="label-select-colorHex"
                  id="select-colorHex"
                  value={selectedColorHex}
                  label="colorHex"
                  onChange={handleColorHexChange}
                  fullWidth
                  required
                  error={isSubmitted && selectedColorHex === '-1'}
                >
                  <MenuItem value="-1">กรุณาเลือก</MenuItem>
                  {colorHexData.map((col) => (
                    <MenuItem value={col.colorCode}>({col.colorCode}) {col.colorHexData}</MenuItem>
                  ))}
                </Select>
                {isSubmitted && selectedColorHex === '-1' && (
                  <FormHelperText error>กรุณาเลือกสี</FormHelperText>
                )}
              </FormGroup>
            </Grid>
            <Grid item xs={12} md={12}>
              <TextField
                disabled
                margin="normal"
                id="fileName"
                label="ชื่อสินค้า"
                name="fileName"
                autoComplete="fileName"
                variant="standard"
                fullWidth
                value={fileName}
                onChange={(e) => setFileName(e.target.value)}
                inputProps={{ maxLength: 20 }}
              />
            </Grid>
            <Grid item xs={12} md={12}>
              <TextField
                disabled
                margin="normal"
                id="filePath"
                label="filePath"
                name="filePath"
                autoComplete="filePath"
                variant="standard"
                fullWidth
                value={filePath}
                onChange={(e) => setFilePath(e.target.value)}
                inputProps={{ maxLength: 20 }}
              />
            </Grid>

            <br />
            <Grid item xs={12} md={12}>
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
                onClick={handleChangeImageHead}
              >
                Save
              </Button>
            </Grid>
          </Grid>
        </Box>
      </Modal>
    </React.Fragment>
  );
};

export default ProductImageData;
