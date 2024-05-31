import { createTheme } from "@mui/material";
const tokens = createTheme({
  palette: {
    mode: "light",
    primary: {
      main: "#0097a7",
    },
    secondary: {
      main: "#ffd54f",
    },
  },
  typography: {
    fontFamily: ["Noto Sans Thai", "Prompt"].join(","),
  },
  // ...rest of the tokens
});

export { tokens };
