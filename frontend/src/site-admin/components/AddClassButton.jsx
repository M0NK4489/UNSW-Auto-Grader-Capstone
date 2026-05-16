import React, { useState } from 'react';
import { Button, Dialog, DialogTitle, TextField, DialogActions, DialogContent } from '@mui/material';
import axios from 'axios';

const AddClassButton = ({ courseId, setRefresh }) => {
  const [open, setOpen] = useState(false);
  const [className, setClassName] = useState('');

  const handleOpen = () => setOpen(true);
  const handleClose = () => {
    setClassName('');
    setOpen(false);
  };

  const handleAddClass = async () => {
    if (className.trim()) {
      try {
        await axios.post(`http://localhost:8000/admin/course/${courseId}/classes`, {
          class_name: className,
        });
        setRefresh(true); // Refresh the class list
        handleClose();
      } catch (error) {
        console.error('Failed to add class:', error);
      }
    }
  };

  return (
    <>
      <Button type="addClass" variant="contained" color="primary" onClick={handleOpen} sx={{textTransform: 'none', borderRadius: '20px'}}>
        + Add Class
      </Button>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Add New Class</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Class Name"
            name="className"
            fullWidth
            value={className}
            onChange={(e) => setClassName(e.target.value)}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} variant="outlined" sx={{ color: 'grey', textTransform: 'none', borderRadius: '20px' }}>
            Cancel
          </Button>
          <Button type="handle-add-class" onClick={handleAddClass} variant="contained" color="primary" sx={{textTransform: 'none', borderRadius: '20px'}}>
            Add
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default AddClassButton;