import React, { useState } from 'react';
import { useNotification } from '../../NotificationContext';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText } from '@mui/material';
import axios from 'axios';

const RemoveCourseButton = ({ courseId, onRemove }) => {
  const [open, setOpen] = useState(false);
  const { showNotification } = useNotification();

  // Function to handle course deletion
  const handleRemove = async () => {
    try {
      await axios.delete(`http://localhost:8000/admin/courses/${courseId}`);
      showNotification(`Course removed successfully.`, 'success');
      onRemove(); // Callback to refresh the courses after deletion
      setOpen(false);
    } catch (err) {
      showNotification("Error removing course", 'error')
      console.error("Error removing course:", err.response || err.message);
    }
  };

  // Functions for confirmation popup
  const handleOpenDialog = () => {
    setOpen(true); 
  };

  const handleCloseDialog = () => {
    setOpen(false); 
  };

  return (
    <div>
      <Button
        variant="contained"
        size="small"
        sx={{
          backgroundColor: '#ee7979',
          '&:hover': { backgroundColor: '#d46767' },
          color: 'white',
          mr: 1,
          borderRadius: '50px',
          textTransform: 'none',
        }}
        onClick={handleOpenDialog}
      >
        Remove
      </Button>

    <Dialog open={open} onClose={handleCloseDialog}>
    <DialogContent>
      <DialogContentText>
        Are you sure you want to delete this course?
        This action cannot be undone.
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={handleCloseDialog} variant="outlined" color="grey" sx={{ color: 'grey', textTransform: 'none', borderRadius: '20px' }}>
        Cancel
      </Button>
      <Button type="delete" onClick={handleRemove} variant="contained" color="error" sx={{ textTransform: 'none', borderRadius: '20px' }}>
        Delete
      </Button>
    </DialogActions>
    </Dialog>
  </div>
  );
};

export default RemoveCourseButton;
