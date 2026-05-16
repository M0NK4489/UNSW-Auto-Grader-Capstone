import React from 'react';
import { Box, Typography, Card, List, ListItemButton, ListItemText, Chip } from '@mui/material';

const TestCaseList = ({ combinedTestCases = [], selectedTestcase, handleTestCaseClick }) => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px', height: '100%' }}>
      <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
        Test Cases
      </Typography>
      <Card elevation={0} sx={{ border: '1px solid #ddd', borderRadius: '20px', width: '20vw', height: '100%' }}>
        <List component="nav" aria-label="autotest test cases">
          {combinedTestCases.length === 0 ? (
            <ListItemButton>
              <ListItemText primary="No test cases available" />
            </ListItemButton>
          ) : (
            combinedTestCases.map((testcase, index) => (
              <ListItemButton
                key={index}
                selected={selectedTestcase?.testcaseName === testcase.testcaseName}
                onClick={() => handleTestCaseClick(testcase)}
              >
                <ListItemText primary={testcase.testcaseName} />
                <Chip
                  label={testcase.status ? 'Pass' : 'Fail'}
                  color={testcase.status ? 'success' : 'error'}
                />
              </ListItemButton>
            ))
          )}
        </List>
      </Card>
    </Box>
  );
};

export default TestCaseList;
