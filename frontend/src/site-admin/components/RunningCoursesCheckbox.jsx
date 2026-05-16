import React from 'react';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';

const RunningCoursesCheckbox = ({ showRunningCourses, setShowRunningCourses }) => {
  return (
    <FormControlLabel
      control={<Checkbox checked={showRunningCourses} onChange={(e) => setShowRunningCourses(e.target.checked)} />}
      label="Running courses"
    />
  );
};

export default RunningCoursesCheckbox;
