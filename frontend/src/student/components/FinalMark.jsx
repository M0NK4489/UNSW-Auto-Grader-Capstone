import React from 'react';
import { Typography } from '@mui/material';

const FinalMark = ({ finalMark }) => (
  <Typography variant="body_h1" sx={{ marginTop: '20px', fontSize: '24px' }}>
    Final Mark: {finalMark !== null ? `${finalMark}%` : 'No final mark available'}
  </Typography>
);

export default FinalMark;
