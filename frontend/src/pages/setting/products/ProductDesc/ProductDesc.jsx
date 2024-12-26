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
  Card,
  CardMedia,
  CardContent
} from "@mui/material";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import ProductService from "../../../../services/ProductService";
import AlertService from "../../../../services/AlertService";
import Swal from "sweetalert2";
import AddProductDesc from "./AddProductDesc";
import { styled } from "@mui/material/styles";
import TableCell, { tableCellClasses } from "@mui/material/TableCell";
import ProductDescData from "./ProductDescData";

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

const ProuctDesc = () => {
  const [empId, setEmpId] = useState("");
  const [productId, setProductId] = useState("");
  const [productData, setProductData] = useState([]);
  const [productName, setProductName] = useState("");
  const [productDesc, setProductDesc] = useState("");
  const [minPrice, setMinPrice] = useState(0.00);
  const [maxPrice, setMaxPrice] = useState(0.00);
  const [currency, setCurrency] = useState("THB");
  const [currencyCode, setCurrencyCode] = useState("฿");
  const [productTypeId, setProductTypeId] = useState(null);
  const [flagDel, setFlagDel] = useState(0);


  const [pageNo, setPageNo] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");

  const [open, setOpen] = useState(false);
  const handleOpen = (colhex) => setOpen(true);
  const handleClose = () => setOpen(false);
  const dispatch = useDispatch();
  const [isSubmitted, setIsSubmitted] = useState(false);

  useEffect(() => {
    setProductId(localStorage.getItem("productId"));
    setEmpId(localStorage.getItem("empId"));
  }, []);

  useEffect(() => {
    getProductData(pageNo, rowsPerPage, searchQuery, empId);
  }, [pageNo, rowsPerPage, searchQuery, empId]);

  const getProductData = async (pageNo, rowsPerPage, searchQuery) => {
    dispatch(showLoading());
    let result = await ProductService.getProductData(
      pageNo,
      rowsPerPage,
      searchQuery
    ).catch((error) => {
      if (error) {
        AlertService.showMessageError(error.message);
        return;
      }
    });
    // console.log(result);
    setProductData(result.productList);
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

  const handleSaveNewProduct = async () => {
    setIsSubmitted(true);

    if (!productName || !maxPrice || !currency) {
      return;
    } else if (productName.trim().length == 0 || maxPrice.trim().length == 0 || currency.trim().length == 0) {
      return;
    }

    let datas = {
      productId: productId,
      productName: productName,
      productDesc: productDesc,
      minPrice: minPrice,
      maxPrice: maxPrice,
      currency: currency,
      currencyCode: currencyCode,
      productTypeId: productTypeId,
      flagDel: flagDel,
    };

    dispatch(showLoading());

    let result = await ProductService.saveOrUpdateProduct(datas, empId).catch(
      (error) => {
        AlertService.showMessageError(error.message);
        return;
      }
    );
    if (result) {
      handleClose();
      AlertService.showMessageSuccess("เพิ่มข้อมูลสำเร็จแล้ว");
      getProductData(pageNo, rowsPerPage, searchQuery, empId);
    }
    dispatch(unLoading());
  };

  const handleEditProduct = (products) => {
    dispatch(showLoading());
    setProductId(products.productId);
    setProductName(products.productName);
    setProductDesc(products.productDesc);
    setMinPrice(products.minPrice);
    setMaxPrice(products.maxPrice);
    setCurrency(products.currency);
    setCurrencyCode(products.currencyCode);
    setProductTypeId(products.productTypeId);
    setFlagDel(products.flagDel);

    dispatch(showLoading());
    handleOpen();
    dispatch(unLoading());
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

  const handleDeleteUser = async (products) => {
    Swal.fire({
      icon: "warning",
      title: "คุณแน่ใจใช่หรือไม่?",
      html: `คุณแน่ใจว่าต้องการลบข้อมูลของ <strong>สินค้า ${products.productDesc} (${products.productName})</strong> </br>โดยข้อมูลนี้จะถูกลบออกจากระบบถาวร`,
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
          AlertService.showMessageErrorAPI(error);
          return;
        });
        if (result === "success") {
          AlertService.showMessageSuccess("ลบข้อมูลสำเร็จ");
          getProductData(pageNo, rowsPerPage, searchQuery, empId);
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
          <Typography color="primary.main">Product Description</Typography>
        </Breadcrumbs>
        <AddProductDesc />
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
                Manage Product Description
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
                จัดการข้อมูลรายละเอียดสินค้า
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
                <StyledTableCell align="center">ประเภท</StyledTableCell>
                <StyledTableCell align="center">สินค้า</StyledTableCell>
                <StyledTableCell align="center">รายละเอียด</StyledTableCell>
                <StyledTableCell align="center">ราคา (min)</StyledTableCell>
                <StyledTableCell align="center">ราคา (max)</StyledTableCell>
                <StyledTableCell align="center">หน่วย</StyledTableCell>
                <StyledTableCell align="center">แก้ไข</StyledTableCell>
                <StyledTableCell align="center">เปิดการใช้งาน</StyledTableCell>
                <StyledTableCell align="center">ลบ</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productData.map((row, index) => {
                return <ProductDescData data={row} index={index} />;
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
              แก้ไขข้อมูลรายละเอียดสินค้า
            </Typography>
            <br />
            <Icon
              sx={{
                border: 2,
                bgcolor: currency,
                borderColor: "black",
                borderRadius: 10,
              }}
            ></Icon>
            <br />
            <TextField
              required
              error={isSubmitted && (!productName || productName.trim().length == 0)}
              helperText={isSubmitted && (!productName || productName.trim().length == 0) ? "กรุณากรอกชื่อสินค้า" : ""}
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
            <br />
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
            <TextField
              margin="normal"
              id="minPrice"
              label="ราคา (min)"
              name="minPrice"
              autoComplete="minPrice"
              variant="standard"
              fullWidth
              value={minPrice}
              type="number"
              InputProps={{ inputProps: { min: 0, max: 10 } }}
              onChange={(e) => setMinPrice(e.target.value)}
            />
            <br />
            <TextField
              required
              error={isSubmitted && (!maxPrice || maxPrice.trim().length == 0)}
              helperText={isSubmitted && (!maxPrice || maxPrice.trim().length == 0) ? "กรุณากรอกรหัสสี" : ""}
              margin="normal"
              id="maxPrice"
              label="รหัสสี"
              name="maxPrice"
              autoComplete="maxPrice"
              variant="standard"
              fullWidth
              value={maxPrice}
              type="number"
              InputProps={{ inputProps: { min: 0, max: 10 } }}
              onChange={(e) => setMaxPrice(e.target.value)}
            />
            <TextField
              required
              error={isSubmitted && (!currency || currency.trim().length == 0)}
              helperText={isSubmitted && (!currency || currency.trim().length == 0) ? "กรุณากรอกรหัสสี(HEX)" : ""}
              margin="normal"
              id="currency"
              label="รหัสสี (HEX)"
              name="currency"
              autoComplete="currency"
              variant="standard"
              fullWidth
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              inputProps={{ maxLength: 7 }}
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
              onClick={handleSaveNewProduct}
            >
              Save
            </Button>
          </Box>
        </Modal>
      </Grid>
    </Grid>
  );
};

export default ProuctDesc;
