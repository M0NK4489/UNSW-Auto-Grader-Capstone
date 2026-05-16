import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material';

// import { postApiCall } from '../helpers/APICall';
// import { useNavigate } from 'react-router-dom';

const FormContainer = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '20px',
  marginBottom: '75px',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  }
});

export default FormContainer;