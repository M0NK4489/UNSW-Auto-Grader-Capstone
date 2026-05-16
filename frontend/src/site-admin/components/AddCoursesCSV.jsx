import React, { useState } from 'react';
import Papa from 'papaparse';
import { Dialog, DialogActions, DialogContent, DialogTitle, Button, Box, Typography } from '@mui/material';
import axios from 'axios';

const AddCoursesCSV = ({ open, handleClose, onSave }) => {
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
    
        // Group rows by TermName, CourseNumber, CourseName, and ClassName
        const coursesData = rows.reduce((acc, row) => {
          const { TermName, CourseNumber, CourseName, ClassName, Role, ZID, Name, CourseAdminZIDs } = row;
    
          // Initialize a new term entry if it doesn’t exist in the accumulator
          if (!acc[TermName]) {
            acc[TermName] = {};
          }
    
          // Initialize a new course entry if it doesn’t exist in the term
          if (!acc[TermName][CourseNumber]) {
            acc[TermName][CourseNumber] = {
              CourseName: CourseName,
              CourseAdminZIDs: [],  // Initialize as an empty array for admin ZIDs
              classes: {}
            };
          }
    
          // Add course admin ZIDs if provided
          if (CourseAdminZIDs) {
            const adminZIDsArray = CourseAdminZIDs.split(";").map(zid => zid.trim());
            acc[TermName][CourseNumber].CourseAdminZIDs = [
              ...new Set([...acc[TermName][CourseNumber].CourseAdminZIDs, ...adminZIDsArray])
            ]; // Use Set to avoid duplicates
          }
    
          // Initialize a new class entry if it doesn’t exist in the course
          if (ClassName && !acc[TermName][CourseNumber].classes[ClassName]) {
            acc[TermName][CourseNumber].classes[ClassName] = { tutors: [], students: [] };
          }
    
          // Add tutors and students to the respective arrays in the class
          if (Role && Role.toLowerCase() === 'tutor') {
            acc[TermName][CourseNumber].classes[ClassName].tutors.push({ TutorZID: ZID, TutorName: Name });
          } else if (Role && Role.toLowerCase() === 'student') {
            acc[TermName][CourseNumber].classes[ClassName].students.push({ StudentZID: ZID, StudentName: Name });
          }
    
          return acc;
        }, {});

        try {
          // Make a single API call to import multiple courses with classes, tutors, and students
          console.log(coursesData);
          await axios.post(`http://localhost:8000/admin/term/import-courses`, {
            coursesData: coursesData
          });
    
          // Trigger a refresh to update the list of courses
          onSave()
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

export default AddCoursesCSV;
