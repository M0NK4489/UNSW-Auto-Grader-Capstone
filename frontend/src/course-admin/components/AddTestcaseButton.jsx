import React, { useState } from 'react';
import Button from '@mui/material/Button';
import Popover from '@mui/material/Popover';
import Typography from '@mui/material/Typography';
import TextField from '@mui/material/TextField';
import Box from '@mui/material/Box';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';


const AddTestcaseButton = ({ assignmentID, assignmentName, onTestcaseAdded }) => {
  const [anchorEl, setAnchorEl] = useState(null);
  const [testcaseName, setTestcaseName] = useState('');
  const navigate = useNavigate();

  const handleClick = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
    setTestcaseName('');
  };

  const handleSubmit = async () => {
    if (testcaseName.trim()) {
      try {
        const response = await axios.post('http://localhost:8000/courseadmin/create_testcases', {
          assignmentID,
          assignmentName,
          testcaseName,
        });
        console.log('Testcase added:', response.data);
        handleClose();
        onTestcaseAdded(); // Call the reload function in the parent component
      } catch (error) {
        console.error('Failed to create test case:', error);
      }
    }
  };

  return (
    <div>
      <Box display="flex" gap={2}>
        <Button variant="contained" color="primary" onClick={handleClick}>
          Add New Testcase
        </Button>
        <Button variant="contained" color="primary" onClick={() => navigate(-1)}>
          Back
        </Button>
      </Box>
      <Popover
        open={Boolean(anchorEl)}
        anchorEl={anchorEl}
        onClose={handleClose}
        anchorOrigin={{
          vertical: 'center',
          horizontal: 'right',
        }}
        transformOrigin={{
          vertical: 'center',
          horizontal: 'left',
        }}
      >
        <Box sx={{ padding: 2, bgcolor: '#d3d3d3', boxShadow: 3, width: '200px' }}>
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', color: '#333' }}>
            Testcase Name
          </Typography>
          <TextField
            fullWidth
            name="testcase-name"
            variant="outlined"
            size="small"
            placeholder="Testcase Name"
            value={testcaseName}
            onChange={(e) => setTestcaseName(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSubmit()}
            sx={{ bgcolor: '#f5f5f5', marginTop: 1 }}
          />
          <Button type="add" onClick={handleSubmit} color="black" >ADD</Button>
        </Box>
      </Popover>
    </div>
  );
}

export default AddTestcaseButton;