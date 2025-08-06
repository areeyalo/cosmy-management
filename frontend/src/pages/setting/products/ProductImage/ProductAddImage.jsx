import React, { useEffect, useState } from "react";
import {
  Grid,
  Box,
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
  TablePagination,
  Card
} from "@mui/material";
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { useParams } from "react-router-dom";
import ProductImageService from "../../../../services/ProductImageService";
import ProductService from "../../../../services/ProductService";
import AlertService from "../../../../services/AlertService";
import AddThisProductImage from "./AddThisProductImage";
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
  const { productId, productName } = useParams();

  const [productData, setProductData] = useState([]);

  const [productImageData, setProductImageData] = useState([]);
  const [empId, setEmpId] = useState("");

  const [pageNo, setPageNo] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState(productName);

  const dispatch = useDispatch();

  useEffect(() => {
    setSearchQuery(productName);
  }, []);

  const getProductData = async () => {
    dispatch(showLoading());
    let result = await ProductService.getAllProductData().catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    setProductData(result);
    dispatch(unLoading());
  };

  useEffect(() => {
    getProductData();
  }, []);

  useEffect(() => {
    getProductImageData(pageNo, rowsPerPage, searchQuery, empId);
  }, [pageNo, rowsPerPage, searchQuery, empId]);

  const getProductImageData = async (pageNo, rowsPerPage, searchQuery) => {
    if (searchQuery.length == 0 || searchQuery.length >= 3) {
      dispatch(showLoading());
      let result = await ProductImageService.getProductImageData(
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

      setProductImageData(result.imageList);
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
          <Link underline="hover" color="primary.main" href={`/setting/products`}>
            Product
          </Link>
          <Typography color="primary.main">Product Image</Typography>
        </Breadcrumbs>
        <AddThisProductImage productId={productId} productName={productName} />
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
                <StyledTableCell align="center">Product</StyledTableCell>
                <StyledTableCell align="center">Name</StyledTableCell>
                <StyledTableCell align="center">Head</StyledTableCell>
                <StyledTableCell align="center">ลบ</StyledTableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {productImageData.map((row, index) => {
                return <ProductImageData data={row} index={index} pageNo={pageNo} rowsPerPage={rowsPerPage} />;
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
      </Grid>
    </Grid>
  );
};

export default ProuctImage;
