import React, { useState } from 'react';
import { useNotification } from '../../NotificationContext';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText } from '@mui/material';
import axios from 'axios';

const RemoveTermButton = ({ termId, onRemove }) => {
  const [open, setOpen] = useState(false);
  const { showNotification } = useNotification();

  // Handler function to remove the teaching period
  const handleRemove = async () => {
    try {
      await axios.delete(`http://localhost:8000/admin/terms/${termId}`);
      showNotification(`Teaching period removed successfully.`, 'success');
      onRemove(); // Callback to refresh the courses after deletion
      setOpen(false); 
    } catch (err) {
      showNotification("Error removing teaching period", 'error')
      console.error("Error removing teaching period", err.response || err.message);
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
        Delete period
      </Button>

    <Dialog open={open} onClose={handleCloseDialog}>
    <DialogContent>
      <DialogContentText>
        Are you sure you want to delete this teaching period?
        This action cannot be undone.
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={handleCloseDialog} color="grey">
        Cancel
      </Button>
      <Button type="delete" onClick={handleRemove} color="error">
        Delete
      </Button>
    </DialogActions>
    </Dialog>
  </div>
  );
};

export default RemoveTermButton;