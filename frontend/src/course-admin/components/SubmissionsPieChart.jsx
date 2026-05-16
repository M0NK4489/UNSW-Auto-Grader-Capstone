// StatusGauage.jsx
import React from 'react';
import { Box, Typography } from '@mui/material';
// import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';
import { PieChart, pieArcLabelClasses } from '@mui/x-charts/PieChart';


// Utility function to determine color based on value
const statusColors = {
    'no submission': '#ff4c4c',
    'submitted': '#9ddc14',
    'marking': '#ffdc03',
    'feedback': '#4c99ff',
    'pending release': 'orange'
  };

const SubmissionsPieChart = ({ data }) => {
  return (
    <Box
      sx={{
        border: '1px solid #ccc',
        borderRadius: '10px',
        width: '100%',
        height: '99%',
        backgroundColor: 'transparent',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Typography variant="h6" sx={{ margin: '20px 0px 15px 20px', fontWeight: 'bold', color: '#5C5C5C' }}>
        Submission Progress
      </Typography>
      <Box
        sx={{
          display: 'flex',
          width: '100%',
          height: '80%',
          position: 'relative',
          minHeight: '120px',
        }}
      >
        <PieChart
          series={[
            {
              arcLabel: (item) => `${item.value}%`,
              arcLabelMinAngle: 5,
              arcLabelRadius: '60%',
              data: data.map(({ status, value }) => ({
                id: status,
                value,
                label: `${status}`,
                color: statusColors[status],

              })),
            },
          ]}
          slotProps={{
            legend: {
              direction: 'column',
              position: {
                vertical: 'middle',
                horizontal: 'right',
              },
              itemMarkWidth: 20,
              itemMarkHeight: 2,
              markGap: 5,
              itemGap: 10,
            }
          }}
          // slotProps={{
          //   position: 'relative', // Position of the legend
          //   direction: 'column', // Layout the legend items in a row
          //   sx: {
          //     '& .MuiLegend-label': {
          //       fontSize: '0.875rem', // Smaller font size for the legend labels
          //     },
          //     '& .MuiLegend-marker': {
          //       width: '6px', // Adjust the size of the colored boxes
          //       height: '6px',
          //     },
          //   },
          // }}
          sx={{
            [`& .${pieArcLabelClasses.root}`]: {
              fontWeight: 'bold'
            },
          }}
        />
      </Box>

    </Box>
  );
};

export default SubmissionsPieChart;
