import React, { useState } from 'react';
import Papa from 'papaparse';
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, Box, Typography } from '@mui/material';
import axios from 'axios';

const AddMembersClassCSV = ({ open, handleClose, classId, setRefresh }) => {
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (event) => {
    setSelectedFile(event.target.files[0]);
  };

  // Handle drag-and-drop functionality
  const handleDrop = (event) => {
    event.preventDefault();
    if (event.dataTransfer.files && event.dataTransfer.files.length > 0) {
      setSelectedFile(event.dataTransfer.files[0]);
      event.dataTransfer.clearData();
    }
  };

  const handleDragOver = (event) => {
    event.preventDefault();
  };

  const handleImport = () => {
    if (!selectedFile) {
      alert('No file selected.');
      return;
    }

    // Parse the CSV file
    Papa.parse(selectedFile, {
      header: true,
      complete: async (results) => {
        const rows = results.data;

        // Separate tutors and students based on the "Role" field
        const tutors = rows.filter((row) => row.Role && row.Role.toLowerCase() === 'tutor');
        const students = rows.filter((row) => row.Role && row.Role.toLowerCase() === 'student');

        // Prepare data payload for the API call
        const class_members = {
          tutors: tutors.map((tutor) => ({ TutorZID: tutor.ZID, TutorName: tutor.Name })),
          students: students.map((student) => ({ StudentZID: student.ZID, StudentName: student.Name })),
        };

        try {
          console.log()
          // Make a single API call to add both tutors and students
          await axios.post(`http://localhost:8000/courseadmin/classcsv`, {
            class_members: class_members,
            classId: classId
          });

          // Trigger a refresh to update the list of tutors and students
          setRefresh(true);
          alert('Import successful!');
          handleClose(); // Close the dialog after a successful import
        } catch (error) {
          console.error('Failed to import:', error);
          alert('Failed to import some entries. Please check the console for more details.');
        }
      },
      error: (error) => {
        console.error('Error parsing CSV:', error);
        alert('Failed to parse CSV file.');
      },
    });
  };

  return (
    <Dialog open={open} onClose={handleClose} maxWidth="xs" fullWidth>
      <DialogTitle>Upload CSV file</DialogTitle>
      <DialogContent>
        <Box
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          sx={{
            border: '2px dashed #ccc',
            borderRadius: 2,
            padding: 4,
            textAlign: 'center',
            cursor: 'pointer',
            bgcolor: selectedFile ? '#f0f8ff' : 'transparent',
          }}
        >
          <input
            type="file"
            accept=".csv"
            onChange={handleFileChange}
            style={{ display: 'none' }}
            id="csvUpload"
          />
          <label htmlFor="csvUpload" style={{ cursor: 'pointer' }}>
            <Typography variant="body1" gutterBottom>
              Drag and Drop or browse
            </Typography>
            <Typography variant="body2" color="textSecondary">
              File types accepted: .csv
            </Typography>
          </label>
          {selectedFile && <Typography mt={2}>Selected file: {selectedFile.name}</Typography>}
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={handleClose} sx={{ color: 'grey' }}>Cancel</Button>
        <Button onClick={handleImport} variant="contained" color="primary" sx={{ backgroundColor: '#fede38', color: 'black' }}>
          Import
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default AddMembersClassCSV;

