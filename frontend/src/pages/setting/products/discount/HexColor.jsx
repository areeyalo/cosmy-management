import { Box, Typography } from "@mui/material";
import React, { useEffect, useState } from "react";
import authendService from "../../../../services/AuthenService";

const HexColor = ()=>{
    const [data, setData] = useState([]);

    useEffect(()=>{
       let data =  authendService.setUserDetail(data).then();
       setData(data);
    })
    return(
        <Box>{data.map((value,index)=>{
            return(<Typography>{value}</Typography>)
        })}</Box>

    )
}


export default HexColor;