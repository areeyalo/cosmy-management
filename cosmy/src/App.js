import * as React from 'react'
import logo from './logo.svg';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import Menubar from './main/menubar'
import './App.css';

const theme = createTheme({
  typography: {
    allVariants: {
      fontFamily: 'Prompt',
      textTransform: 'none',
      fontSize: 16,
    },
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <Menubar />
    </ThemeProvider>
  );
}

export default App;
