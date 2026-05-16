import React from 'react';
import { Box, Typography } from '@mui/material';

const AssignmentInfo = ({ assignmentInfo }) => (
  <Box sx={{ display: 'flex', flexDirection: 'column', gap:'20px' }}>
    <Box sx={{
      display:'flex',
      flexDirection:'column',
    }}>
      <Typography variant="body_h1">{assignmentInfo.CourseNumber}</Typography>
      <Typography variant="body_h1" sx={{ fontSize: '22px', color: '#c6c6c6' }}>
        {assignmentInfo.CourseName}
      </Typography>
    </Box>
    <Box>
      <Typography variant="body2" sx={{ fontSize: '20px' }}>
        Assignment: {assignmentInfo.assignment_name}
      </Typography>
    </Box>
  </Box>
);

export default AssignmentInfo;
