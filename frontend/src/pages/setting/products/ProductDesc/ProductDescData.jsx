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
  IconButton,
  Modal,
  Tooltip,
  Switch,
  Card,
  CardMedia,
  Collapse,
  FormGroup,
  Select,
  MenuItem,
  InputLabel,
  FormHelperText,
  Alert,
  Link
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import ColorLensIcon from '@mui/icons-material/ColorLens';
import DeleteIcon from "@mui/icons-material/Delete";
import LoopIcon from '@mui/icons-material/Loop';
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ProductService from "../../../../services/ProductService";
import CupSizesService from "../../../../services/CupSizesService";
import AlertService from "../../../../services/AlertService";
import Swal from "sweetalert2";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import ProductTypeService from "../../../../services/ProductTypeService";
import UnitService from "../../../../services/UnitService";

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

const ProductDescData = (props) => {
  const [productTypeData, setProductTypeData] = useState([]);
  const [unitData, setUnitData] = useState([]);
  const [selectedProductType, setSelectedProductType] = React.useState("-1");
  const [selectedUnit, setSelectedUnit] = React.useState("-1");

  const [empId, setEmpId] = useState("");
  const [productId, setProductId] = useState("");
  const [productData, setProductData] = useState([]);
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [currency, setCurrency] = useState("THB");
  const [currencyCode, setCurrencyCode] = useState("฿");
  const [productTypeId, setProductTypeId] = useState(null);
  const [unitId, setUnitId] = useState(null);
  const [flagDel, setFlagDel] = useState(0);
  const [filePath, setFilePath] = useState("");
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
    setProductId(localStorage.getItem("productId"));
    setEmpId(localStorage.getItem("empId"));
  }, []);

  useEffect(() => {

  }, []);

  const getProductData = async () => {
    dispatch(showLoading());
    let result = await ProductService.getProductData().catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    setProductData(result.productList);
    setTotalCount(result.total);
    dispatch(unLoading());
  };


  const handleProductTypeChange = (event) => {
    setSelectedProductType(event.target.value);
  };

  const getProductTypeData = async () => {
    dispatch(showLoading());
    let result = await ProductTypeService.getProductTypeAllActiveData().catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    setProductTypeData(result);
    dispatch(unLoading());
  };

  const handleUnitChange = (event) => {
    setSelectedUnit(event.target.value);
  };

  useEffect(() => {
    getProductTypeData();
    getUnitData();
  }, []);

  const getUnitData = async () => {
    dispatch(showLoading());
    let result = await UnitService.getUnitAllData().catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    setUnitData(result);
    dispatch(unLoading());
  };

  const handleSaveEditNewProduct = async () => {
    setIsSubmitted(true);

    if (!productName) {
      return;
    } else if (productName.trim().length == 0) {
      return;
    }

    let datas = {
      productId: productId,
      productName: productName,
      productDesc: productDesc,
      currency: setSelectedUnit,
      currencyCode: currencyCode,
      productTypeId: selectedProductType,
      unitId: selectedUnit,
      flagDel: flagDel,
      filePath: filePath
    };

    dispatch(showLoading());
    let result = await ProductService.updateFormProduct(datas, empId).catch(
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
          navigate('/setting/products', { state: { refresh: true } });
          window.location.reload();
          getProductData();
        }
      });
    } else {
      handleClose();
    }

    dispatch(unLoading());
  };

  const handleEditProduct = (products) => {
    dispatch(showLoading());
    setProductId(products.productId);
    setProductName(products.productName);
    setProductDesc(products.productDesc);
    setCurrency(products.currency);
    setCurrencyCode(products.currencyCode);
    setSelectedProductType(products.productTypeId);
    setSelectedUnit(products.unitId);
    setFlagDel(products.flagDel);

    handleOpen();
    dispatch(unLoading());
  };

  const handleNewCupSize = async (products) => {
    Swal.fire({
      icon: "warning",
      title: "คุณแน่ใจใช่หรือไม่?",
      html: `ต้องการดึงข้อมูล Cup-Sizes ของ <strong>สินค้า ${products.productName}</strong> </br>ใหม่อีกครั้ง`,
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      confirmButtonColor: "#003F51",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        dispatch(showLoading());
        let result = await ProductService.getNewCupSizes(
          products.productId,
          empId
        ).catch((error) => {

          if (error?.status === 401) {
            return null;
          } else {
            AlertService.showMessageErrorAPI(error);
            return null;
          }
        });
        if (result === "success") {
          Swal.fire({
            title: "Success",
            text: "ดำเนินการสำเร็จ",
            icon: "success",
            confirmButtonText: "OK",
          }).then((result) => {
            if (result.isConfirmed) {
              navigate('/setting/products', { state: { refresh: true } });
              window.location.reload();
              getProductData();
            }
          });
        }
      }
      dispatch(unLoading());
    });
  };

  const handleCancelProduct = async (products, checked) => {
    const flagDel = checked ? "0" : "1";
    const data = {
      productId: products.productId,
      flagDel: flagDel,
    };

    dispatch(showLoading());

    let result = await ProductService.updateFlagDel(data, empId).catch(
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

  const handleDeleteProduct = async (products) => {
    Swal.fire({
      icon: "warning",
      title: "คุณแน่ใจใช่หรือไม่?",
      html: `ต้องการลบข้อมูลของ <strong>สินค้า ${products.productDesc} (${products.productName})</strong> </br>โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
      showCancelButton: true,
      confirmButtonText: "ยืนยัน",
      confirmButtonColor: "#003F51",
      cancelButtonText: "ยกเลิก",
    }).then(async (result) => {
      if (result.isConfirmed) {
        dispatch(showLoading());
        let result = await ProductService.deleteProduct(
          products.productId,
          empId
        ).catch((error) => {
          if (error?.status === 401) {
            return null;
          } else {
            AlertService.showMessageErrorAPI(error);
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
              navigate('/setting/products', { state: { refresh: true } });
              window.location.reload();
              getProductData();
            }
          });
        }
      }
      dispatch(unLoading());
    });
  };

  const handleCancelCupSize = async (otherCupSize, checked) => {
    const flagDel = checked ? "0" : "1";
    const data = {
      cupSizeId: otherCupSize.cupSizeId,
      flagDel: flagDel,
    };

    dispatch(showLoading());

    let result = await CupSizesService.updateCupSizeFlagDel(data, empId).catch(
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

  return (
    <React.Fragment>

      <TableRow
        key={row.productId}
        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
      >
        <StyledTableCell2>
          <Tooltip title='Display Cup-Sizes'>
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
          <Tooltip title='Manage Images'>
            <Link
              component="button"
              variant="body2"
              onClick={() => {
                window.location.href = `/setting/productImage/${row.productId}/${row.productName}`;
              }}
            >
              <CardMedia
                component="img"
                image={row.filePath}
                sx={{
                  objectFit: "scale-down",
                  maxHeight: "150px",
                  width: "90%"
                }}
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "../assets/images/products/noimage.jpg";
                }}
              />
            </Link>
          </Tooltip>
        </StyledTableCell2>
        <StyledTableCell2 align="center">{row.productTypeName}</StyledTableCell2>
        <StyledTableCell2 align="center">{row.productName}</StyledTableCell2>
        <StyledTableCell2 align="center">{row.productDesc}</StyledTableCell2>
        <StyledTableCell2 align="center">
          {row.otherCupSize.length > 0 ? row.otherCupSize.length : <span > - </span>}
          <br />
          <Tooltip title='Load New Cup-Size Click!!'>
            <IconButton
              color="warning"
              onClick={() => handleNewCupSize(row)}
            >
              <LoopIcon />
            </IconButton>
          </Tooltip>
        </StyledTableCell2>
        <StyledTableCell2 align="center">
          <Tooltip title='Manage Colors'>
            <IconButton
              aria-label="edit"
              color="info"
              onClick={() => {
                window.location.href = `/setting/color/${row.productId}/${row.productName}`;
              }}
            >
              <ColorLensIcon />
            </IconButton>
          </Tooltip>
        </StyledTableCell2>
        <StyledTableCell2 align="center">
          <Tooltip title='Edit Click!!'>
            <IconButton
              aria-label="edit"
              color="secondary"
              onClick={() => handleEditProduct(row)}
            >
              <EditIcon />
            </IconButton>
          </Tooltip>
        </StyledTableCell2>
        <StyledTableCell2 align="center">
          <Switch
            defaultChecked={row.flagDel == 0 ? true : false}
            inputProps={{ "aria-label": "controlled" }}
            color="primary"
            onChange={(e) =>
              handleCancelProduct(row, e.target.checked)
            }
          />
        </StyledTableCell2>
        <StyledTableCell2 align="center">
          <IconButton
            aria-label="delete"
            color="error"
            onClick={() => handleDeleteProduct(row)}
          >
            <DeleteIcon />
          </IconButton>
        </StyledTableCell2>
      </TableRow>
      <TableRow>
        <TableCell
          style={{ paddingBottom: 0, paddingTop: 0, border: "none" }}
          colSpan={12}
        >
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box sx={{ margin: 1, mt: 2 }}>
              {/* <Typography variant="h6" fontWeight={600} color="#2A3547">Cup/Size</Typography> */}
              <Table aria-label="simple table">
                <TableHead>
                  <TableRow>
                    <StyledTableCell align="center">CUP</StyledTableCell>
                    <StyledTableCell align="center">SIZE</StyledTableCell>
                    <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {row.otherCupSize && row.otherCupSize.length > 0 ? (
                    row.otherCupSize.map((oi, idx) => (
                      <TableRow
                        key={oi.cupSizeId}
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        <StyledTableCell align="center">{oi.cup}{oi.sizeSap}</StyledTableCell>
                        <StyledTableCell align="center">{oi.size}</StyledTableCell>
                        <StyledTableCell align="center">
                          <Switch
                            defaultChecked={oi.flagDel == 0 ? true : false}
                            inputProps={{ "aria-label": "controlled" }}
                            color="primary"
                            onChange={(e) =>
                              handleCancelCupSize(oi, e.target.checked)
                            }
                          />
                        </StyledTableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <StyledTableCell colSpan={9} align="center">
                        <Alert severity="warning">
                          Cup Size Not Found.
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
            แก้ไขข้อมูลรายละเอียดสินค้า
          </Typography>
          <br />
          <Grid container spacing={2}>
            <Grid item xs={12} md={12}>
              <FormGroup>
                <InputLabel
                  id="label-select-productType"
                  variant="subtitle1"
                >
                  ประเภทสินค้า
                </InputLabel>
                <Select
                  labelId="label-select-productType"
                  id="select-productType"
                  value={selectedProductType}
                  label="ProductType"
                  onChange={handleProductTypeChange}
                  fullWidth
                  required
                  error={isSubmitted && selectedProductType === '-1'}
                >
                  {productTypeData.map((pdty) => (
                    <MenuItem value={pdty.productTypeId}>{pdty.productTypeName}</MenuItem>
                  ))}
                </Select>
                {isSubmitted && selectedProductType === '-1' && (
                  <FormHelperText error>กรุณาเลือกประเภทสินค้า</FormHelperText>
                )}
              </FormGroup>
            </Grid>
            <Grid item xs={12} md={12}>
              <TextField
                required
                disabled
                margin="normal"
                id="productName"
                label="ชื่อสินค้า"
                name="productName"
                autoComplete="productName"
                variant="standard"
                fullWidth
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                inputProps={{ maxLength: 20 }}
              />
            </Grid>
            <Grid item xs={12} md={12}>
              <TextField
                margin="normal"
                id="productDesc"
                label="รายละเอียด"
                name="productDesc"
                autoComplete="productDesc"
                variant="standard"
                fullWidth
                value={productDesc}
                onChange={(e) => setProductDesc(e.target.value)}
                inputProps={{ maxLength: 500 }}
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
                onClick={handleSaveEditNewProduct}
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

export default ProductDescData;
