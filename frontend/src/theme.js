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
    fontFamily: ["NotoSansThai", "Prompt"].join(","),
  },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: "15px",
        },
      },
    },
    MuiTypography: {
      variants: {},
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: "25px",
        },
      },
    },
    MuiListItem: {
      styleOverrides: {
        root: {
          ":hover": {
            color: "primary.main",
            "& .MuiListItemIcon-root": {
              color: "#003F51"
            }
          },
          paddingLeft: "1rem",
          paddingRight: "1rem",
          paddingTop: "0.3rem",
         
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
         // borderRadius: "25px",
        },
      },
    },
    MuiListItemIcon:{
      styleOverrides:{
        root:{
          ":hover": "#003F51"
        }
      }
    }
  },
  // ...rest of the tokens
});

export { tokens };
