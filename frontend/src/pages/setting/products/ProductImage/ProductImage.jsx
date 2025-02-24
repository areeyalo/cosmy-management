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
  MenuItem,
  Modal,
  Icon,
  FormHelperText,
  TablePagination,
  Card,
  CardMedia,
  CardContent,
  FormGroup,
  FormControlLabel,
  Checkbox,
  InputLabel,
  Select
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import ProductImageService from "../../../../services/ProductImageService";
import ProductService from "../../../../services/ProductService";
import ColorHexService from "../../../../services/ColorHexService";
import AlertService from "../../../../services/AlertService";
import Swal from "sweetalert2";
import AddProductImage from "./AddProductImage";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import ProductImageData from "./ProductImageData";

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

const ProuctImage = () => {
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
  const [imageHead, setImageHead] = useState("");
  const [colorCode, setColorCode] = useState("");
  const [hexColorCode, setHexColorCode] = useState("");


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
    setImageId(localStorage.getItem("imageId"));
    setEmpId(localStorage.getItem("empId"));
  }, []);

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
      console.log(result);
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });
    setColorHexData(result);
    dispatch(unLoading());
  };

  useEffect(() => {
    getProductImageData(pageNo, rowsPerPage, searchQuery, empId);
  }, [pageNo, rowsPerPage, searchQuery, empId]);

  const getProductImageData = async (pageNo, rowsPerPage, searchQuery) => {
    dispatch(showLoading());
    let result = await ProductImageService.getProductImageData(
      pageNo,
      rowsPerPage,
      searchQuery
    ).catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });

    setProductImageData(result.imageList);
    setTotalCount(result.total);
    dispatch(unLoading());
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
  };

  const handleSaveNewImage = async () => {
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

    let result = await ProductImageService.saveOrUpdateProduct(datas, empId).catch(
      (error) => {
        AlertService.showMessageError(error.message);
        return;
      }
    );
    if (result) {
      handleClose();
      AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
      getProductImageData(pageNo, rowsPerPage, searchQuery, empId);
    }
    dispatch(unLoading());
  };

  const handleEditProductImage = (images) => {
    dispatch(showLoading());

    setImageId(images.imageId);
    setProductId(images.productId);
    setImageNo(images.imageNo);
    setFileName(images.fileName);
    setFilePath(images.filePath);
    setFlagDel(images.flagDel);
    setImageHead(images.imageHead);
    setColorCode(images.colorCode);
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

  const handleDeleteImage = async (images) => {
    Swal.fire({
      icon: "warning",
      title: "คุณแน่ใจใช่หรือไม่?",
      html: `คุณแน่ใจว่าต้องการลบรูปของ <strong>สินค้า ${images.productId} (${images.fileName})</strong> </br>โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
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
          AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
          getProductImageData(pageNo, rowsPerPage, searchQuery, empId);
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
          <Typography color="primary.main">Product Image</Typography>
        </Breadcrumbs>
        <AddProductImage />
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
                Manage Product Image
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
                จัดการข้อมูลรูปภาพสินค้า
              </Typography>
            </Grid>
            <Grid item xs={4} md={4}>
              <Box display="flex" justifyContent="flex-end" mb={2}>
                <TextField
                  label="Search"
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
                <StyledTableCell align="center"></StyledTableCell>
                <StyledTableCell align="center"></StyledTableCell>
                <StyledTableCell align="center">Color</StyledTableCell>
                <StyledTableCell align="center">Product</StyledTableCell>
                <StyledTableCell align="center">Name</StyledTableCell>
                <StyledTableCell align="center">Head</StyledTableCell>
                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                <StyledTableCell align="center">ลบ</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productImageData.map((row, index) => {
                return <ProductImageData data={row} index={index} />;
              })}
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
              แก้ไขข้อมูลรูปภาพสินค้า
            </Typography>
            <br />
            <Icon
              sx={{
                border: 2,
                bgcolor: "while",
                borderColor: "black",
                borderRadius: 10,
              }}
            ></Icon>
            <br />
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
                <FormHelperText error>กรุณาเลือกประเภทสินค้า</FormHelperText>
              )}
            </FormGroup>
            <Box p={2} component="form">
              <FormGroup>
                <InputLabel
                  id="label-select-colorHex"
                  variant="subtitle1"
                >
                  สี
                </InputLabel>
                <Select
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
            </Box>
            <TextField
              required
              error={isSubmitted && (!fileName || fileName.trim().length == 0)}
              helperText={isSubmitted && (!fileName || fileName.trim().length == 0) ? "กรุณากรอกชื่อรูปภาพ" : ""}
              margin="normal"
              id="fileName"
              label="ชื่อ"
              name="fileName"
              autoComplete="fileName"
              variant="standard"
              fullWidth
              value={fileName}
              onChange={(e) => setFileName(e.target.value)}
              inputProps={{ maxLength: 200 }}
            />
            <br />
            <TextField
              margin="normal"
              id="filePath"
              label="รายละเอียด"
              name="filePath"
              autoComplete="filePath"
              variant="standard"
              fullWidth
              value={filePath}
              onChange={(e) => setFilePath(e.target.value)}
              inputProps={{ maxLength: 500 }}
            />

            <br />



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
              onClick={handleSaveNewImage}
            >
              Save
            </Button>
          </Box>
        </Modal>
      </Grid>
    </Grid>
  );
};

export default ProuctImage;
