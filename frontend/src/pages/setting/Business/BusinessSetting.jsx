import {
  Box,
  Breadcrumbs,
  Button,
  Checkbox,
  Chip,
  FormControlLabel,
  FormGroup,
  Grid,
  IconButton,
  Tooltip,
  Link,
  MenuItem,
  Modal,
  Paper,
  Select,
  Switch,
  TablePagination,
  TextField,
  Typography,
  FormHelperText,
  FormControl
} from "@mui/material";
import React, { useEffect, useState } from "react";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import BusinessService from "../../../services/BusinessService";
import { useDispatch } from "react-redux";
import AlertService from "../../../services/AlertService";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import Swal from "sweetalert2";
import { showLoading, unLoading } from "../../../redux/action/loadingAction";
import MasterService from "../../../services/MasterService";
import AddBusiness from "./AddBusiness";
import ProductTypeService from "../../../services/ProductTypeService";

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

const BusinessSetting = () => {

  const [empId, setEmpId] = useState("");
  const [business, setBusiness] = useState([]);
  const [selectedProductType, setSelectedProductType] = React.useState("-1");
  const [currentBusiness, setCurrentBusiness] = useState([]);
  const [busDesc, setBusDesc] = useState("");
  const [pageNo, setPageNo] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [productCode, setProductCode] = useState([]);
  const [currentProductCode, setCurrentProductCode] = useState([]);
  const [productTypeData, setProductTypeData] = useState([]);

  const dispatch = useDispatch();

  const [open, setOpen] = useState(false);
  const handleOpen = (row) => setOpen(true);
  const handleClose = () => setOpen(false);

  const [isSubmitted, setIsSubmitted] = useState(false);

  const GetBusinessData = async (pageNo, rowsPerPage, searchQuery) => {
    let result = await BusinessService.getBusinessAllSearch(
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

    setBusiness(result.businessDTOs);
    setTotalCount(result.total);
  };

  const getAllProductCode = async () => {
    let result = await MasterService.getAllProductGroupCode().catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });
    setProductCode(result);
  };

  const handleProductTypeChange = (event) => {
    setSelectedProductType(event.target.value);
  };

  const getProductTypeData = async () => {
    dispatch(showLoading());
    let result = await ProductTypeService.getProductTypeAllData().catch((error) => {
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

  const handleEditBusiness = (row) => {
    console.log(row);
    dispatch(showLoading());
    setCurrentBusiness(row);

    //assign product code
    let productCodeList = row.listProductGroupCode;
    let productCodeArr = [];
    productCodeList.map((row) => {
      productCodeArr.push(row.prodgrpCode);
    });

    setCurrentProductCode(productCodeArr);
    setSelectedProductType(row.productTypeId);
    setBusDesc(row.busDesc);
    handleOpen();
    getAllProductCode();
    getProductTypeData();
    dispatch(unLoading());
  };

  const handleCancelBusiness = async (business, checked) => {
    const flagDel = checked ? false : true;
    const data = {
      busId: business.busId,
      flagDel: flagDel,
    };

    dispatch(showLoading());

    let result = await BusinessService.updateFlagDel(data, empId).catch(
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
      if (flagDel == true) {
        AlertService.showMessageSuccess("ปิดการใช้งานเรียบร้อยแล้ว");
      } else {
        AlertService.showMessageSuccess("เปิดการใช้งานเรียบร้อยแล้ว");
      }
    }

    dispatch(unLoading());
  };

  const handleChangeIsCalDiscount = async (business, checked) => {
    const flagCal = checked ? 'Y' : 'N';
    const data = {
      productTypeId: business.productTypeId,
      iSCalDSICOUNTRATE: flagCal
    };

    dispatch(showLoading());

    let result = await ProductTypeService.updateIsCalDiscountRate(data, empId).catch(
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
      if (flagCal == 'Y') {
        showMessageSuccessConfirmIsCal("ตั้งค่าสะสมส่วนลดเรียบร้อย");
      } else {
        showMessageSuccessConfirmIsCal("ยกเลิกการสะสมส่วนลด");
      }
     
    }
    dispatch(unLoading());
  };

  const showMessageSuccessConfirmIsCal = (msg) => {
    Swal.fire({
      title: "Success",
      text: msg,
      icon: "success",
      confirmButtonText: "OK",
    }).then((result) => {
      if (result.isConfirmed) {
         window.location.reload();
      }
    });
  };

  const handleCheckProduct3Pos = (e) => {
    // console.log(e.target.value);
    // console.log(e.target.checked);
    let isCheck = e.target.checked;
    let checkboxVal = e.target.value;

    if (isCheck === true) {
      setCurrentProductCode((currentProductCode) => [
        ...currentProductCode,
        checkboxVal,
      ]);
    } else if (isCheck === false) {
      setCurrentProductCode(
        currentProductCode.filter((item) => item !== checkboxVal)
      );
    }
  };

  const handleSaveEditBusiness = async () => {
    setIsSubmitted(true);

    //get business list
    let productCodeList = [];
    currentProductCode.map((row) => {
      let product_data = {
        busId: currentBusiness.busId,
        prodgrpCode: row,
        createdBy: localStorage.getItem("empId"),
        createdOn: new Date(),
        flagDel: 0,
      };
      productCodeList.push(product_data);
    });

    let datas = {
      busId: currentBusiness.busId,
      busName: currentBusiness.busName,
      busDesc: busDesc,
      productTypeId: selectedProductType,
      updatedBy: localStorage.getItem("empId"),
      updatedOn: new Date(),
      listProductGroupCode: productCodeList
    };

    let result = await BusinessService.updateBusinessData(datas).catch((error) => {
      if (error?.status === 401) {
        return null;
      } else {
        AlertService.showMessageError(error.message);
        return null;
      }
    });

    if (result) {
      handleClose();
      setCurrentBusiness([]); //clear data
      GetBusinessData(pageNo, rowsPerPage, searchQuery);
      AlertService.showMessageSuccess("แก้ไขข้อมูลสำเร็จแล้ว");
    }
  };

  const handleSearch = (event) => {
    setSearchQuery(event.target.value);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPageNo(0);
  };

  const handleChangePage = (event, newPage) => {
    setPageNo(newPage);
  };

  useEffect(() => {
    setEmpId(localStorage.getItem("empId"));
    GetBusinessData(pageNo, rowsPerPage, searchQuery);
  }, [pageNo, rowsPerPage, searchQuery]);


  return (
    <Grid
      container
      lg={12}
      md={12}
      sm={12}
      xs={12}
      sx={{ backgroundColor: "#F5F5F5", width: "inherit" }}
      alignItems="center"
      justifyContent="center"
    >
      {/* <SideBarLayout productGroupId={productGroup} onItemClicked={handleItemClick} /> */}
      <Grid item lg={9} md={12} sm={12} xs={12} p={1}>
        <Breadcrumbs
          aria-label="breadcrumb"
          sx={{ color: "primary.main", padding: "1rem" }}
        >
          <Link underline="hover" color="primary.main" href="#">
            Settings
          </Link>
          <Typography color="primary.main">Manage Business Product</Typography>
        </Breadcrumbs>

        {/* Add New Business */}
        {/* <AddBusiness /> */}
        <TableContainer
          component={Paper}
          elevation={1}
          sx={{ padding: "1rem", marginTop: "1rem" }}
        >
          <Grid container spacing={2} mt={1}>
            <Grid item xs={12} md={8}>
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
                Manage Business Product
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
                จัดการข้อมูล Business Product
              </Typography>
            </Grid>
            <Grid item xs={12} md={4}>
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
          <br></br>
          <Table aria-label="simple table">
            <TableHead>
              <TableRow>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Id</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Type</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Business</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>Description</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '40%', textAlign: 'center' }}>Product Code</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>แก้ไข</TableCell>
                <TableCell className="table-cell-head" sx={{ width: '10%', textAlign: 'center' }}>เปิดการใช้งาน</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {business !== null && business.length > 0 ? (
                business.map((row, index) => (
                  <TableRow
                    key={row.busId}
                    sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                  >
                    <TableCell align="center">{row.busId}</TableCell>
                    <TableCell align="center">
                      {row.productTypeId != null ?
                        <Tooltip title='Calculate Discount.'>

                          <FormGroup>
                            <FormControlLabel
                              control={<Checkbox id="chkIsCal" defaultChecked={row.iSCalDSICOUNTRATE == "Y" ? true : false} />}
                              label={row.productTypeName}
                              onChange={(e) =>
                                handleChangeIsCalDiscount(row, e.target.checked)
                              }
                            />
                          </FormGroup>
                        </Tooltip>
                        : false
                      }

                    </TableCell>
                    <TableCell align="center"><b>{row.busName}</b></TableCell>
                    <TableCell align="center"><b>{row.busDesc}</b></TableCell>
                    <TableCell align="center">
                      {row.listProductGroupCode.map((prd) => (
                        <Chip
                          label={prd.prodgrpCode}
                          color="secondary"
                          sx={{ margin: "2px", height: "28px" }}
                        ></Chip>
                      ))}
                    </TableCell>
                    <TableCell align="center">
                      <IconButton
                        aria-label="edit"
                        color="secondary"
                        onClick={() => handleEditBusiness(row)}
                      >
                        <EditIcon />
                      </IconButton>
                    </TableCell>
                    <TableCell align="center">
                      <Switch
                        defaultChecked={row.flagDel == 0 ? true : false}
                        inputProps={{ "aria-label": "controlled" }}
                        color="primary"
                        onChange={(e) =>
                          handleCancelBusiness(row, e.target.checked)
                        }
                      />
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <Typography>Not Found</Typography>
              )}
            </TableBody>
          </Table>

          <TablePagination
            rowsPerPageOptions={[10, 15, 20]}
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
              แก้ไขข้อมูล
            </Typography>
            <br></br>
            <Typography variant="subtitle1" sx={{ color: "#036f7bff", fontWeight: 'bold' }}>
              {currentBusiness.busName}
            </Typography>
            <br></br>
            <TextField
              margin="normal"
              id="busDesc"
              name="busDesc"
              autoComplete="busDesc"
              variant="standard"
              fullWidth
              value={busDesc}
              onChange={(e) => setBusDesc(e.target.value)}
              inputProps={{ maxLength: 500 }}
            />
            <br></br>
            <br></br>
            <FormGroup>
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
              {isSubmitted && (selectedProductType === '-1' || selectedProductType === null) && (
                <FormHelperText error sx={{ fontSize: '1rem' }}>กรุณาเลือกประเภทสินค้า</FormHelperText>
              )}
            </FormGroup>
            <br></br>
            <Typography variant="subtitle1" sx={{ color: "#0097a7" }}>
              กลุ่มสินค้า
            </Typography>
            <FormControl sx={{ m: 3 }} component="fieldset" variant="standard">
              <FormGroup style={{ flexDirection: 'column' }}>
                {productCode.filter(prd => prd.sortIndex % 3 == 1).map((row) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={handleCheckProduct3Pos}
                        value={row.prodgrpCode}
                        defaultChecked={
                          currentProductCode.indexOf(row.prodgrpCode) >= 0 ? true : false
                        }
                      ></Checkbox>
                    }
                    label={row.prodgrpCode}
                  ></FormControlLabel>
                ))}
              </FormGroup>
            </FormControl>
            <FormControl sx={{ m: 3 }} component="fieldset" variant="standard">
              <FormGroup style={{ flexDirection: 'column' }}>
                {productCode.filter(prd => prd.sortIndex % 3 == 2).map((row) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={handleCheckProduct3Pos}
                        value={row.prodgrpCode}
                        defaultChecked={
                          currentProductCode.indexOf(row.prodgrpCode) >= 0 ? true : false
                        }
                      ></Checkbox>
                    }
                    label={row.prodgrpCode}
                  ></FormControlLabel>
                ))}
              </FormGroup>
            </FormControl>
            <FormControl sx={{ m: 3 }} component="fieldset" variant="standard">
              <FormGroup style={{ flexDirection: 'column' }}>
                {productCode.filter(prd => prd.sortIndex % 3 == 0).map((row) => (
                  <FormControlLabel
                    control={
                      <Checkbox
                        onChange={handleCheckProduct3Pos}
                        value={row.prodgrpCode}
                        defaultChecked={
                          currentProductCode.indexOf(row.prodgrpCode) >= 0 ? true : false
                        }
                      ></Checkbox>
                    }
                    label={row.prodgrpCode}
                  ></FormControlLabel>
                ))}
              </FormGroup>
            </FormControl>
            {isSubmitted && (currentProductCode == null || currentProductCode.length == 0) && (
              <FormHelperText error sx={{ fontSize: '1rem' }}>กรุณาเลือกรหัสสินค้า</FormHelperText>
            )}
            <br></br>
            <Button
              variant="contained"
              sx={{ float: "right" }}
              onClick={handleSaveEditBusiness}
            >
              Save
            </Button>
          </Box>
        </Modal>
      </Grid>
    </Grid>
  );
};

export default BusinessSetting;
