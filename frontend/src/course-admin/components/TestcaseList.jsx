import React, { useState, useEffect } from 'react';
import Paper from "@mui/material/Paper";
import axios from "axios";
import AddTestcaseButton from '../components/AddTestcaseButton';
import { Box, Typography, Card, List, ListItemButton, ListItemText, Chip } from '@mui/material';


const TestcaseList = ({ assignmentID, assignmentName, onTestcaseSelect  }) => {
  const [testcases, setTestcases] = useState([]);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [selectedTestcase, setSelectedTestcase] = useState(null);

  const handleGetTestcaseList = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/courseadmin/get_all_testcases`, {
        params: {
          assignmentID: assignmentID,
          assignmentName: assignmentName
        }
      });
      setTestcases(response.data);
    } catch (error) {
      console.error('Failed to fetch test cases:', error);
    }
  };

  useEffect(() => {
    handleGetTestcaseList();
  }, [assignmentID, assignmentName]);

  const handleClick = (index, testcaseName) => {
    if (index !== selectedIndex) {
      setSelectedIndex(index);
      onTestcaseSelect(testcaseName); // Relay selected item back to parent
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '65%' }}>
      <Typography variant="h1" sx={{ fontSize: '26px' }}>
        {assignmentName}
      </Typography>
      <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
        Test Cases
      </Typography>
      <Card elevation={0} sx={{ border: '1px solid #ddd', borderRadius: '20px', width: '20vw', height: '100%' }}>
        <List component="nav" aria-label="testcase list">
          {testcases.length === 0 ? (
            <ListItemButton>
              <ListItemText primary="No test cases available" />
            </ListItemButton>
          ) : (
            testcases.map((testcase, index) => (
              <ListItemButton
                key={index}
                selected={selectedIndex === index}
                onClick={() => handleClick(index, testcase)}
              >
                <ListItemText primary={testcase} />
                {/* Optional: Add status or additional info */}
              </ListItemButton>
            ))
          )}
        </List>
      </Card>
      <AddTestcaseButton
        assignmentID={assignmentID}
        assignmentName={assignmentName}
        onTestcaseAdded={handleGetTestcaseList}
      />
    </Box>
  );
};

export default TestcaseList;
