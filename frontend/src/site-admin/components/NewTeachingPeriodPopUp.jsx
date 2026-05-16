import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Button,
  Box,
  Typography
} from '@mui/material';
import axios from 'axios'; // Add axios for HTTP requests
import { useNotification } from '../../NotificationContext';

const NewTeachingPeriodPopUp = ({ open, handleClose, onSave }) => {
  const { showNotification } = useNotification();
  const [teachingPeriod, setTeachingPeriod] = useState({
    name: '',
    periodStart: '',
    periodEnd: ''
  });
  

  const handleChange = (e) => {
    setTeachingPeriod({
      ...teachingPeriod,
      [e.target.name]: e.target.value,
    });
  };

  const handleSave = async () => {
    try {

      //Ensure no empty fields
      if (teachingPeriod.name === '' 
          || teachingPeriod.periodStart === ''
          || teachingPeriod.periodEnd === '') {
        showNotification("All fields are required", "error");
        return;
      }

      //Ensure term name is not a duplicate
      const terms = await axios.get('http://localhost:8000/admin/terms');
      for (const i in terms.data) {
        if (teachingPeriod.name === terms.data[i][1]) {
          showNotification("A term with this name already exists", "error");
        return;
        }
      }

      //Ensure dates are correctly formatted and valid
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(teachingPeriod.periodStart) 
        || !dateRegex.test(teachingPeriod.periodEnd)) {
        showNotification("Dates must be in YYYY-MM-DD format.", "error");
        return;
      }
      
      //Ensure dates are valid
      const periodStart = new Date(teachingPeriod.periodStart);
      const periodEnd = new Date(teachingPeriod.periodEnd);
      if (isNaN(periodStart.getTime()) || isNaN(periodEnd.getTime())) {
         showNotification('Dates must be valid', "error");
        return;
      }

      //Ensure start date is before end date
      if (teachingPeriod.periodStart > teachingPeriod.periodEnd) {
        showNotification('Start date must come before the end date.', "error");
        return;
      }

      // Extract year from the periodStart
      const year = teachingPeriod.periodStart.split('-')[0];  // Get the year from 'YYYY-MM-DD'

      const response = await axios.post('http://localhost:8000/admin/terms', {
        name: teachingPeriod.name,          // String
        start: teachingPeriod.periodStart,  // String (should be formatted as 'YYYY-MM-DD')
        end: teachingPeriod.periodEnd,      // String (should be formatted as 'YYYY-MM-DD')
        year: year                          // Extracted year from periodStart
      });
      showNotification(`Teaching Period ${teachingPeriod.name} created successfully`, "success");
      onSave();  // Notify the parent to refresh the list
      handleClose();  // Close the popup after save
    } catch (err) {
      // Log error details
      if (err.response) {
        console.error("Error Response:", err.response.data);  // API response data
        console.error("Status Code:", err.response.status);   // HTTP status code
        console.error("Headers:", err.response.headers);      // HTTP headers
      } else if (err.request) {
        console.error("Error Request:", err.request);         // Request made but no response received
      } else {
        console.error("Error Message:", err.message);         // Other errors
      }
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="sm" fullWidth>
      <DialogTitle>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography variant="h6">New Teaching Period</Typography>
        </Box>
      </DialogTitle>
      <DialogContent>
        <TextField
          fullWidth
          margin="normal"
          label="Name"
          name="name"
          value={teachingPeriod.name}
          onChange={handleChange}
          required
        />
        <TextField
          fullWidth
          margin="normal"
          label="Period Start"
          name="periodStart"
          value={teachingPeriod.periodStart}
          onChange={handleChange}
          placeholder="YYYY-MM-DD"
          required
        />
        <TextField
          fullWidth
          margin="normal"
          label="Period End"
          name="periodEnd"
          value={teachingPeriod.periodEnd}
          onChange={handleChange}
          placeholder="YYYY-MM-DD"
          required
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} variant="outlined" sx={{ color: 'grey', textTransform: 'none', borderRadius: '20px' }}>
          Cancel
        </Button>
        <Button type="save" onClick={handleSave} variant="contained" color="primary" sx={{ textTransform: 'none', borderRadius: '20px' }}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewTeachingPeriodPopUp;