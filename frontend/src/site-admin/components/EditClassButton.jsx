import React from 'react';
import { Button } from '@mui/material';
import '../GlobalStyle.css'; 

const EditClassButton = ({ onClick }) => {
  return (
    <Button
      variant="contained"
      className="shared-course-btn edit-course-edit-btn"
      onClick={onClick}
    >
      Edit
    </Button>
  );
};

export default EditClassButton;