import React from 'react';
import { Button } from '@mui/material';

const TextButton = ({ children, sx, ...props }) => {
  return (
    <Button
      sx={{
        textTransform: 'none',
        margin: '25px 5px',
        color: 'secondary.main',
        backgroundColor: 'transparent',
        boxShadow: 'none',
        '&:hover': {
          backgroundColor: 'transparent',
        },
        ...sx
      }}
      {...props}  // Pass down other props like variant, startIcon, etc.
    >
      {children}
    </Button>
  );
};

const OutlinedButton = ({ children, sx, ...props }) => {
  return (
    <Button 
      sx={{
        textTransform: 'none',
        padding: '5px 20px',
        fontWeight: "bold",
        borderRadius: '10px',
        margin: '25px 5px',
        backgroundColor: 'transparent',
        color: 'black',
        border: '1.5px solid #f6d50a',
        boxShadow: 'none',
        '&:hover': {
          backgroundColor: 'primary.main', // unsw yellow
          color: 'white',
          borderColor: 'primary.main',
          boxShadow: 'none',
        },
        '&:active': {
          backgroundColor: '#b29a02', // unsw yellow
          color: 'white',
          borderColor: '#b29a02',
          boxShadow: 'none',
        },
        ...sx
      }}
      {...props}  // Pass down other props like variant, startIcon, etc.
    >
      {children}  {/* Ensure children (label) is displayed */}
    </Button>
  );
};

const StyledButton = ({ children, sx, ...props }) => {
  return (
    <Button 
      sx={{
        textTransform: 'none',
        padding: '5px 20px',
        fontWeight: "bold",
        borderRadius: '10px',
        margin: '25px 5px',
        backgroundColor: 'primary.main',
        color: '#333333',
        // border: '1.5px solid #f6d50a',
        boxShadow: 'none',
        '&:hover': {
          backgroundColor: '#e5c70b', // unsw yellow
          color: '#3a3a3a',
          // borderColor: '#b29a02',
          boxShadow: 'none',
        },
        '&:active': {
          backgroundColor: '#e5c70b', // unsw yellow
          color: 'black',
          // borderColor: '#b29a02',
          boxShadow: 'none',
        },
        ...sx
      }}
      {...props}  // Pass down other props like variant, startIcon, etc.
    >
      {children}  {/* Ensure children (label) is displayed */}
    </Button>
  );
};

const SubmitButton = ({ label = 'Submit', icon, variant = 'contained', sx, ...props }) => {
  const buttonVariants = {
    text: TextButton,
    outlined: OutlinedButton,
    contained: StyledButton,
  };
  const ButtonType = buttonVariants[variant] || StyledButton;
  return (
    <ButtonType
      startIcon={icon}
      sx={sx}
      {...props}
    >
      {label}  {/* Pass the label as children */}
    </ButtonType>
  );
};

export default SubmitButton;
