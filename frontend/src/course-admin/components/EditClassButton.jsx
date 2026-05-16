import React from 'react';
import { Button } from '@mui/material';
import '../GlobalStyle.css'; 

const EditClassButton = ({ onClick }) => {
  return (
    <Button
      variant="contained"
      onClick={onClick}
      sx={{ textTransform: 'none', borderRadius: '20px' }}
    >
      Edit
    </Button>
  );
};

export default EditClassButton;