// NewCoursePopUp.jsx
import React, { useState } from 'react';
import { Dialog, DialogActions, DialogContent, DialogTitle, TextField, Button, Box, Typography } from '@mui/material';
import axios from 'axios';

const NewCoursePopUp = ({ open, handleClose, termId }) => {
  const [courseName, setCourseName] = useState('');
  const [courseCode, setCourseCode] = useState('');
  const [errorMessage, setErrorMessage] = useState(''); // To display errors

  const handleSave = async () => {
    setErrorMessage(''); // Reset error message
    try {
      //Ensure forms are non-empty
      if (courseName === '' || courseCode === '') {
        setErrorMessage('Please input all required fields.');
        return;
      }
      // Send the course data to the backend
      const response = await axios.post('http://localhost:8000/admin/courses', {
        name: courseName,
        course_code: courseCode,
        term_id: termId,
      });
      console.log('Course created:', response.data);
      handleClose(); // Close the dialog after saving
    } catch (error) {
      if (error.response && error.response.data && error.response.data.detail) {
        setErrorMessage(error.response.data.detail); // Set the error message
      } else {
        console.error('Error creating course:', error);
      }
    }
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center' }}>
        <Box sx={{ fontSize: '30px', mr: 1 }}>+</Box>
        Add New Course
      </DialogTitle>
      <DialogContent>
        {errorMessage && (
          <Typography color="error" sx={{ mb: 2 }}>
            {errorMessage}
          </Typography>
        )}
        <TextField
          label="Name"
          name="CourseName"
          fullWidth
          margin="dense"
          value={courseName}
          onChange={(e) => setCourseName(e.target.value)}
          placeholder="Object Oriented Programming"
          required
        />
        <TextField
          label="Course Code"
          name="CourseCode"
          fullWidth
          margin="dense"
          value={courseCode}
          onChange={(e) => setCourseCode(e.target.value)}
          placeholder="COMP2511"
          required
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} variant="outlined" sx={{ color: 'grey', textTransform: 'none', borderRadius: '20px' }}>Cancel</Button>
        <Button type="save" onClick={handleSave} variant="contained" color="primary" sx={{ backgroundColor: '#fede38', color: 'black', textTransform: 'none', borderRadius: '20px' }}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default NewCoursePopUp;
