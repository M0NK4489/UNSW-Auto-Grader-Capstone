// components/AddCourseButton.jsx
import React from 'react';
import Button from '@mui/material/Button';

const AddCourseButton = ({ termId, handleDialogOpen, ...props }) => {
  return (
    <Button
      type="add-course"
      variant="contained"
      color="primary"
      onClick={() => handleDialogOpen(termId)}
      sx={{
        textTransform: 'none',
        borderRadius: '50px',
      }}
      data-testid={props['data-testid']}
    >
      + Add Course
    </Button>
  );
};

export default AddCourseButton;
