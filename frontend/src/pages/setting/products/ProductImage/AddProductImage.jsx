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
    Autocomplete,
    InputLabel,
    FormHelperText,
    ImageList,
    ImageListItem,
    ImageListItemBar,
    IconButton
} from "@mui/material";
import ProductImageService from "../../../../services/ProductImageService";
import ProductService from "../../../../services/ProductService";
import AlertService from "../../../../services/AlertService";
import moment from 'moment';
import { showLoading, unLoading } from "../../../../redux/action/loadingAction";
import { useDispatch } from "react-redux";
import { useNavigate } from 'react-router-dom';
import { useParams } from "react-router-dom";
import "../../../../cssExternalStyles.css"
import Swal from "sweetalert2";
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import parse from 'html-react-parser';

const AddProuctImage = () => {
    const [productData, setProductData] = useState([]);
    const [selectedProduct, setSelectedProduct] = React.useState("-1");

    const { productId0, productName } = useParams();

    console.log(productId0 + " - " + productName);
    const [empId, setEmpId] = useState("");
    const [imageId, setImageId] = useState("");
    const [productId, setProductId] = useState("");
    const [imageNo, setImageNo] = useState("");
    const [fileName, setFileName] = useState("");
    const [filePath, setFilePath] = useState("");
    const [flagDel, setFlagDel] = useState(0);
    const [imageHead, setImageHead] = useState("");
    const [isSubmitted, setIsSubmitted] = useState(false);
    const [labelShowImgErr, setLabelShowImgErr] = useState("");

    var multipleFileObj = [];
    var multipleFileArray = [];

    const [multipleFile, setMultipleFile] = useState([]);
    const [objFile, setObjFile] = useState([]);

    const uploadMultipleFiles = (e) => {

        var tot_rec = e.target.files.length;
        var tot_size_pass = 0;
        var tot_type_pass = 0;

        var html_err = "<div style='text-align: left;'>";

        html_err += "<span style='color : #cc0000; font-size: 23px;'><h2></h3>กรุณาตรวจสอบรูปภาพ!!</h2></span>";

        for (let i = 0; i < e.target.files.length; i++) {
            var file_name = "";
            if (e.target.files[i].type == "image/jpeg" || e.target.files[i].type == "image/png") {
                tot_type_pass++;
            } else {
                html_err += "<br/>";
                file_name = e.target.files[i].name;
                html_err += "<br/>" + (i + 1) + ") " + file_name + " <b>:</b> <span style='color : #cc0000;'>file type incorrect.</span>"
            }

            var filesize = (e.target.files[i].size / 1024).toFixed(4); // KB
            // 2048 = 2MB 
            if (filesize <= 2048) {
                tot_size_pass++;
            } else {
                if (file_name == "") {
                    html_err += "<br/>";
                    file_name = e.target.files[i].name;
                    html_err += "<br/>" + (i + 1) + ") " + file_name + " <b>:</b> <span style='color : #cc6600'>size more than 2MB.</span>"
                } else {
                    html_err += "<br/><span style='color : #ffffff;'>" + (i + 1) + ") " + file_name + "</span> <b>:</b> <span style='color : #cc6600'>size more than 2MB.</span>"
                }
            }

        }
        html_err += "</div>";

        multipleFileObj.push(e.target.files);

        for (let i = 0; i < multipleFileObj[0].length; i++) {
            multipleFileArray.push(URL.createObjectURL(multipleFileObj[0][i]));
        }
        setMultipleFile(multipleFileArray);

        if (tot_rec == tot_size_pass && tot_rec == tot_type_pass) {
            setLabelShowImgErr("");
            setObjFile(multipleFileObj);
        } else {
            setLabelShowImgErr(html_err);
            Swal.fire({
                icon: "error",
                html: "กรุณา Upload รูปภาพให้ถูกต้อง!",
                showCloseButton: false
            });
        }
    };

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const handleClear = () => {
        setImageId('');
        setProductId(0);
        setImageNo('');
        setFileName('');
        setFilePath('');
        setFlagDel('');
        setImageHead('');
    }

    useEffect(() => {
        setEmpId(localStorage.getItem("empId"));
    }, []);

    const handleProductChange = (event, value) => {
        if (value != null) {
            setSelectedProduct(value.productId);
            setProductId(value.productId);
        }
    };

    const getProductData = async () => {
        dispatch(showLoading());
        let result = await ProductService.getAllProductDataSortByName().catch((error) => {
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

    const handleSaveNewProduct = async () => {
        setIsSubmitted(true);

        if (selectedProduct === '-1' || multipleFile.length == 0) {
            AlertService.showMessageError("กรุณากรอกข้อมูลให้ครบถ้วน");
            return;
        }

        if (objFile.length == 0) {
            AlertService.showMessageError("กรุณา Upload รูปภาพให้ถูกต้อง");
            return;
        }

        dispatch(showLoading());

        const createdOn = moment().format('YYYY-MM-DDTHH:mm:ss.SSSZ');
        let datas = {
            productId: selectedProduct,
            objFile: objFile
        };

        let result = await ProductImageService.saveOrUpdateProductImage(datas, empId).catch((error) => {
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
                    navigate('/setting/productImage', { state: { refresh: true } });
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
                Add Images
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
                เพิ่มรูปภาพสินค้า

            </Typography>
            <Grid container spacing={2} mt={1}>
                <Grid item xs={12} md={6}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel
                                id="label-select-colorHex"
                                variant="subtitle1"
                            >
                                เลือกรูปภาพ <br />
                                <span style={{ color: "red" }}>.jpg or .png only, Size less than 2MB.</span>
                            </InputLabel>
                            <div className="upload-btn-wrapper">
                                <button className="btn">
                                    <AddPhotoAlternateIcon />
                                </button>
                                <input
                                    type="file"
                                    name="myfile"
                                    id="myimagefile"
                                    onChange={uploadMultipleFiles}
                                    multiple
                                    error
                                />
                            </div>
                            {isSubmitted && multipleFile.length == 0 && (
                                <FormHelperText error>กรุณาเลือกรูปภาพอย่างน้อย 1 รูป</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
                <Grid item xs={12} md={6}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <InputLabel
                                id="label-select-productType"
                                variant="subtitle1"
                            ><br />
                                สินค้า
                            </InputLabel>
                            <Autocomplete
                                id="select-productType"
                                freeSolo
                                onChange={handleProductChange}
                                options={productData.map((pd) => pd)}
                                getOptionLabel={(option) => option.productName}
                                renderOption={(props, pd) => {
                                    const { key, ...optionProps } = props;
                                    return (
                                        <Box
                                            key={key}
                                            component="li"
                                            sx={{ '& > img': { mr: 2, flexShrink: 0 } }}
                                            {...optionProps}
                                        >
                                            {pd.productName}
                                        </Box>
                                    );
                                }}
                                renderInput={(params) => <TextField {...params} label="กรุณาเลือก" />}
                                required
                                error={isSubmitted && selectedProduct === '-1'}
                            />
                            {isSubmitted && selectedProduct === '-1' && (
                                <FormHelperText error>กรุณาเลือกประเภทสินค้า</FormHelperText>
                            )}
                        </FormGroup>
                    </Box>
                </Grid>
                <Grid item xs={12} md={12}>
                    <Box p={2} component="form">
                        <FormGroup>
                            <ImageList sx={{ padding: "5px" }} cols={6} rowHeight={164}>
                                {multipleFile.length != 0 &&
                                    multipleFile.map((url, index) => (
                                        <ImageListItem key={url}>
                                            <img
                                                src={url}
                                                loading="lazy"
                                            />
                                            <ImageListItemBar

                                                actionIcon={
                                                    <IconButton
                                                        sx={{ color: 'rgba(255, 255, 255, 0.54)' }}
                                                    >
                                                        {index + 1}
                                                    </IconButton>
                                                }
                                            />
                                        </ImageListItem>
                                    ))}
                            </ImageList>
                            {parse(labelShowImgErr)}
                        </FormGroup>
                    </Box>
                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 5, mb: 5, paddingRight: '16px' }}>
                <Button variant="contained" sx={{ width: '200px', ml: 2, font: 'bold 16px NotoSansThai', borderRadius: "10px" }} onClick={handleSaveNewProduct}>
                    Save
                </Button>
            </Box>
        </TableContainer>
    )
}

export default AddProuctImage;