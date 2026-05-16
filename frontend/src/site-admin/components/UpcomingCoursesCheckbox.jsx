import React from 'react';
import { Checkbox, FormControlLabel } from '@mui/material';

const UpcomingCoursesCheckbox = ({ showUpcomingCourses, setShowUpcomingCourses }) => {
  const handleCheckboxChange = (event) => {
    setShowUpcomingCourses(event.target.checked);
  };

  return (
    <FormControlLabel
      control={<Checkbox checked={showUpcomingCourses} onChange={handleCheckboxChange} />}
      label="Upcoming courses"
    />
  );
};

export default UpcomingCoursesCheckbox;
