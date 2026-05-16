import React, { useState } from 'react';
import '../GlobalStyle.css'; 
import SubmitButton from '../../auth/components/SubmitButton';
import { useNotification } from '../../NotificationContext';
import { Button, Dialog, DialogActions, DialogContent, DialogContentText } from '@mui/material';
import axios from 'axios';

const DeleteAssignmentButton = ({ assignmentID, setRefresh }) => {
  const [open, setOpen] = useState(false);
  const { showNotification } = useNotification();

  // Function to handle assignment deletion
  const handleRemove = async () => {
    try {
      await axios.delete(`http://localhost:8000/courseadmin/delete/assignment`, {params: {assignmentID}});
      showNotification('Assignment deleted successfully', 'success')
      setRefresh((prev) => !prev);
      //onRemove(); // Callback to refresh the courses after deletion
      setOpen(false);
    } catch (error) {
      showNotification('Failed to remove assignment and/or submissions:', 'error');
    }
  }

  // Functions for confirmation popup
  const handleOpenDialog = () => {
    setOpen(true); 
  };

  const handleCloseDialog = () => {
    setOpen(false); 
  };

  return (
    <div>
      <SubmitButton label="Delete"
      onClick={handleOpenDialog}
      sx={{margin: '10px 0 0 0'}}
      />  

    <Dialog open={open} onClose={handleCloseDialog}>
    <DialogContent>
      <DialogContentText>
        Are you sure you want to delete this assignment?
        This action cannot be undone.
      </DialogContentText>
    </DialogContent>
    <DialogActions>
      <Button onClick={handleCloseDialog} color="grey">
        Cancel
      </Button>
      <Button onClick={handleRemove} color="error">
        Delete
      </Button>
    </DialogActions>
    </Dialog>
  </div>
  );
};

export default DeleteAssignmentButton;