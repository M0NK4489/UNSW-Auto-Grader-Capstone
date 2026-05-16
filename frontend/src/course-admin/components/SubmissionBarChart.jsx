import React from 'react';
import { Box, Typography } from '@mui/material';
import { BarChart } from '@mui/x-charts/BarChart';

const SubmissionBarChart = ({ data }) => {
  return (
    <Box
      sx={{
        border: '1px solid #ccc',
        borderRadius: '10px',
        width: '100%',
        height: '99%',
        backgroundColor: 'white',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Typography variant="h6" sx={{ margin: '20px 0px 0px 20px', fontWeight: 'bold', color: '#5C5C5C' }}>
        Grade Distribution
      </Typography>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          height: '100%',
          position: 'relative',
          minHeight: '120px',
          flexDirection: 'column',
          flexGrow: 1,
        }}
      >
        <BarChart
          xAxis={[{ scaleType: 'band', data: ['0-25', '26-50', '51-75', '76-100'] }]}
          series={[
            { label: 'Low', data: data.map(item => item.low) },
            { label: 'High', data: data.map(item => item.high) },
          ]}
          barLabel="value"
          sx={{ height: '100%', width: '100%' }}
          slotProps={{
            legend: {
              labelStyle: {
                fontSize: 12,
              },
              direction: 'row',
              position: {
                vertical: 'top',
                horizontal: 'left',
              },
              itemMarkWidth: 20,
              itemMarkHeight: 2,
              markGap: 5,
              itemGap: 10,
            }
          }}
        />
      </Box>
    </Box>
  );
};

export default SubmissionBarChart;