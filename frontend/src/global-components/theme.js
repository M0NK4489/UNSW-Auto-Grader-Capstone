// theme.js
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  typography: {
    fontFamily: 'Inter, sans-serif', // Default font family
    h1: {
      fontFamily: 'Outfit, sans-serif', // Header font bold
      fontWeight: 'bold',
    },
    h2: {
      fontFamily: 'Inter, sans-serif', // Header 2 font bold
      fontWeight: 'bold',
    },
    body1: {
      fontFamily: 'Inter, sans-serif', // Body content
      fontWeight: 'normal',
    },
    body2: {
      fontFamily: 'Inter, sans-serif', // Body content
      fontWeight: 'bold',
      fontSize: '20px',
    },
    body_h1: {
      fontFamily: 'Outfit, sans-serif', // Body content
      fontWeight: '800',
      fontSize: '32px',
      color: '#707070',
    },
  },
  palette: {
    primary: {
      main: '#ffdc03',
    },
    secondary: {
      main: '#3949ab',
    },
  },
});

export default theme;
