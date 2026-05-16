import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material';

// Reusable ErrorBox component
const ErrorBox = styled(Box)(({ theme }) => ({
  backgroundColor: theme.palette.error.light,
  color: theme.palette.error.contrastText,
  padding: theme.spacing(2),
  borderRadius: theme.shape.borderRadius,
  marginBottom: theme.spacing(2),
  textAlign: 'center',
}));

// ErrorBox expects a `message` prop to display the error text
const ErrorMessage = ({ message }) => {
  if (!message) return null; // Don't render if there's no message

  return (
    <ErrorBox>
      <Typography variant="body1">
        {message}
      </Typography>
    </ErrorBox>
  );
};

export default ErrorMessage;