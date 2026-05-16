import React, { useState } from 'react';
import { Button, Dialog, DialogTitle, DialogActions, DialogContent } from '@mui/material';
import axios from 'axios';

const RunAutotestButton = ({ assignmentID, assignmentName, setRefresh }) => {
  const [open, setOpen] = useState(false);

  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const handleClick = async () => {
    if (assignmentID && assignmentName) {
      try {
        const response = await axios.get('http://localhost:8000/courseadmin/run_autotest', {
          params: {
            assignmentID,
            assignmentName,
          },
        });
        console.log('Autotest started:', response.data);
        if (setRefresh) setRefresh((prev) => !prev); // Trigger refresh if setRefresh function is passed
        handleClose(); // Close dialog after starting autotest
      } catch (error) {
        console.error('Failed to run autotest:', error);
      }
    }
  };

  return (
    <>
      <Button variant="contained" color="primary" onClick={handleOpen}>
        Run Autotest
      </Button>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Run Autotest</DialogTitle>
        <DialogContent>
          <p>Are you sure you want to run the autotest for the assignment: {assignmentName}?</p>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClose} color="secondary">
            Cancel
          </Button>
          <Button onClick={handleClick} color="primary">
            Run
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default RunAutotestButton;
