import React from 'react';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';

const UploadAss = ({ assignmentID, courseID }) => {
  const navigate = useNavigate();
  
  const zipAndUpload = async () => {
    navigate(`/student/course/${courseID}/${assignmentID}/submit`);
  };

  return (
    <div>
      <Button variant="contained" onClick={zipAndUpload} sx={{marginLeft: '5px', textTransform: 'none', padding: '3px 10px', }}>
        View
      </Button>
    </div>
  );
};

export default UploadAss;
