import React from 'react';
import { Button } from '@mui/material';
import '../GlobalStyle.css'; 

const RemoveUserButton = ({ onClick }) => {
  return (
    <Button
      variant="contained"
      className="shared-course-btn edit-course-remove-btn"
      onClick={onClick}
    >
      Remove
    </Button>
  );
};

export default RemoveUserButton;
