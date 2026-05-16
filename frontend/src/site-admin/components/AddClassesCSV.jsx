import React, { useState } from 'react';
import Papa from 'papaparse';
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, Box, Typography } from '@mui/material';
import axios from 'axios';

const AddClassesCSV = ({ open, handleClose, courseId, setRefresh }) => {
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
    
        // Initialize the main data structure for the course import
        const courseData = {
          courseId: courseId,
          courseAdmins: [],
          classes: {}
        };
    
        // Process each row to build course admins and classes
        rows.forEach((row) => {
          const className = row.ClassName;
          const courseAdminZIDs = row.CourseAdminZIDs ? row.CourseAdminZIDs.split(";") : [];
    
          // Add unique course admins
          courseData.courseAdmins = [...new Set([...courseData.courseAdmins, ...courseAdminZIDs])];

          if (!className) {
            return;
          }
    
          // Initialize a new class entry if it doesn’t exist
          if (!courseData.classes[className]) {
            courseData.classes[className] = { tutors: [], students: [] };
          }
    
          // Add tutors and students to the respective arrays
          if (row.Role && row.Role.toLowerCase() === 'tutor') {
            courseData.classes[className].tutors.push({ TutorZID: row.ZID, TutorName: row.Name });
          } else if (row.Role && row.Role.toLowerCase() === 'student') {
            courseData.classes[className].students.push({ StudentZID: row.ZID, StudentName: row.Name });
          }
        });
    
        try {
          console.log(courseData)
          // Send the entire course data object in one request
          await axios.post(`http://localhost:8000/admin/course/import-classes`, courseData);
    
          setRefresh(true);
          alert('Import successful!');
          handleClose();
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
      <DialogTitle>Upload CSV file for Classes</DialogTitle>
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

export default AddClassesCSV;
