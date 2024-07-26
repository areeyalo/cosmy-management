import { createTheme } from "@mui/material";
const tokens = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#003F51",
    },
    secondary: {
      main: "#0097a7",
    },
  },
  typography: {
    fontFamily: ["Noto Sans Thai", "Prompt"].join(","),
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: "15px",
        },
      },
    },
    MuiTypography:{
      variants:{
        
      }
    }
  },
  // ...rest of the tokens
});

export { tokens };
