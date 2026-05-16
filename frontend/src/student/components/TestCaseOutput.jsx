import React from 'react';
import { Box, Typography, Card, Grid } from '@mui/material';
import { getHighlightedDiff } from './Diffs';

const TestCaseOutput = ({ inputContent, outputContent, selectedTestcase }) => {
  const actualOutput = selectedTestcase?.actual_output || 'No actual output available';
  const expectedOutput = outputContent || 'No expected output available';

  return (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', flex: '2' }}>
    {/* Grid container for responsive layout */}
    <Grid container spacing={5}>
      {/* First Row: Input and Expected Output */}
      <Grid item xs={12} md={6}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
            Input
          </Typography>
          <Card
            elevation={0}
            sx={{
              border: '1px solid #ddd',
              borderRadius: '20px',
              width: '100%',
              overflow: 'auto',
              padding: '10px',
              minHeight: '150px',
            }}
          >
            <Typography variant="body2" sx={{ whiteSpace: 'pre-line', fontSize: '14px' }}>
              {selectedTestcase
                ? inputContent || 'No input file; command-line only.'
                : 'Select a test case to view input'}
            </Typography>
          </Card>
        </Box>
      </Grid>

      <Grid item xs={12} md={6}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
            Expected Output
          </Typography>
          <Card
            elevation={0}
            sx={{
              border: '1px solid #ddd',
              borderRadius: '20px',
              width: '100%',
              overflow: 'auto',
              padding: '10px',
              minHeight: '150px',
            }}
          >
            <Typography variant="body2" sx={{ whiteSpace: 'pre-line', fontSize: '14px' }}>
              {selectedTestcase
                ? outputContent || 'No expected output file.'
                : 'Select a test case to view output'}
            </Typography>
          </Card>
        </Box>
      </Grid>

      {/* Second Row: Actual Output and Difference */}
      <Grid item xs={12} md={6}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
            Actual Output
          </Typography>
          <Card
            elevation={0}
            sx={{
              border: '1px solid #ddd',
              borderRadius: '20px',
              width: '100%',
              overflow: 'auto',
              padding: '10px',
              minHeight: '150px',
            }}
          >
            <Typography variant="body2" sx={{ whiteSpace: 'pre-line', fontSize: '14px' }}>
              {selectedTestcase
                ? actualOutput || 'No actual output available.'
                : 'Select a test case to view actual output'}
            </Typography>
          </Card>
        </Box>
      </Grid>

      <Grid item xs={12} md={6}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <Typography variant="body_h1" sx={{ fontSize: '24px', color:'primary.main' }}>
            Difference
          </Typography>
          <Card
            elevation={0}
            sx={{
              border: '1px solid #ddd',
              borderRadius: '20px',
              borderColor: 'primary.main',
              width: '100%',
              overflow: 'auto',
              padding: '10px',
              minHeight: '150px',
            }}
          >
            <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', fontSize: '14px' }}>
              {selectedTestcase
                ? (
                    <>
                      <div>
                      <strong>Expected:</strong>{' '}
                      <span
                        style={{
                          backgroundColor: 'lightgreen',
                        }}
                      >
                        {expectedOutput}
                      </span>
                    </div>
                      <div>
                        <strong>Actual:</strong>{' '}
                        {actualOutput.split('').map((char, idx) => (
                          <span
                            key={idx}
                            style={{
                              backgroundColor: char === expectedOutput[idx] ? 'lightgreen' : 'lightcoral',
                            }}
                          >
                            {char}
                          </span>
                        ))}
                      </div>
                    </>
                  )
                : 'Select a test case to view differences'}
            </Typography>
          </Card>
        </Box>
      </Grid>
    </Grid>
  </Box>
)};

export default TestCaseOutput;
