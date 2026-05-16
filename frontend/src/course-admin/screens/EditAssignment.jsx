import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled, Switch } from '@mui/material';
import SubmitButton from '../../auth/components/SubmitButton';
import Modal from '@mui/material/Modal';
import TextField from '@mui/material/TextField';
import { InputAdornment } from '@mui/material';
import dayjs from 'dayjs';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers-pro/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import axios from 'axios';
import { useNotification } from '../../NotificationContext';

const modalStyle = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const modalBoxStyle = {
  width: '40%',
  maxWidth: '80%',
  maxHeight: '90%',
  padding: '16px',
  overflow: 'auto',
  background: 'white',
  borderRadius: '20px',
};

const EditAssignment = (props) => {
  const [open, setOpen] = React.useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const { assignmentID, assignmentName, weighting, assignmentStart, assignmentEnd, courseID, submissionCloseDate, marksAvailable, penalty, isAutoMarked, setRefresh } = props;

  const [title, setTitle] = React.useState(assignmentName);
  const [weight, setWeight] = React.useState(weighting);
  const [dates, setDates] = React.useState({
    startDate: dayjs(assignmentStart),
    endDate: dayjs(assignmentEnd),
  });
  const [newMarksAvailable, setNewMarksAvailable] = React.useState(marksAvailable);
  const [newLateSubmissionDate, setNewLateSubmissionDate] = React.useState(dayjs(submissionCloseDate));
  const [newPenalty, setNewPenalty] = React.useState(penalty);
  const [newAutoMark, setNewAutoMaked] = React.useState(isAutoMarked);
  const { showNotification } = useNotification();
  
  const validateFields = () => {
    if (
      !title.trim() || 
      !weighting || 
      !dates.startDate ||
      !dates.endDate || 
      !newMarksAvailable || 
      !newLateSubmissionDate || 
      !newPenalty 
    ) {
      return false;
    }
    return true;
  };

  const handleEditAssignment = async () => {
    try {
      // check all fields are filled in
      if (!validateFields()) {
        showNotification("Please fill in all required fields.", "error");
        return;
      }

      const startDate = new Date(dates.startDate.format('YYYY-MM-DDTHH:mm:ss'));
      const endDate = new Date(dates.endDate.format('YYYY-MM-DDTHH:mm:ss'));
      const closeDate = new Date(newLateSubmissionDate.format('YYYY-MM-DDTHH:mm:ss'));
     
      const resp = await axios.get('http://localhost:8000/courseadmin/total_course_weighting', {
        params: { courseID: courseID }
      });
      const totalWeighting = resp.data.totalWeighting + Number(weighting);

      // validate weighting
      if (weighting < 0 || weighting > 100) {
        showNotification("Weighting must be between 0% and 100%", "error");
        return;
      // validate total weighting
      } else if (totalWeighting > 100) {
        showNotification("The total assignment weightings for this course cannot exceed 100%", "error");
        return;
      // validate penalty
      } else if (newPenalty < 0 || newPenalty > 100) {
        showNotification("Penalty must be between 0% and 100%", "error");
        return;
      //Ensure start date is before due date
      } else if (startDate >= endDate) {
        showNotification('Start date must come before the due date.', "error");
        return;
      //Ensure submission close date is after/during due date
      } else if (closeDate < dates.endDate) {
        showNotification('Submission close date must come after/during due date.', "error");
        return;
      }

      const updatedAssignmentData = {
        assignmentID: assignmentID,
        assignmentName: title,
        courseID: courseID,
        weighting: weight,
        start: dates.startDate ? dates.startDate.format('YYYY-MM-DDTHH:mm:ss') : null,
        end: dates.endDate ? dates.endDate.format('YYYY-MM-DDTHH:mm:ss') : null,
        marksAvailable: newMarksAvailable,
        lateSubmissionDate: newLateSubmissionDate.format('YYYY-MM-DDTHH:mm:ss'),
        penalty: newPenalty,
        isautomarked: newAutoMark,
      };
  
      const response = await axios.post('http://localhost:8000/courseadmin/edit_assignment', null, {
        params: updatedAssignmentData,
      });
  
      if (response.status === 200) {
        // Close the modal first to ensure notification displays properly
        handleClose();
        setRefresh((prev) => !prev)
        showNotification("Assignment updated successfully", "success");
  
        // Update the UI locally if needed, e.g., by calling a prop function to refresh data
        if (props.onAssignmentUpdate) {
          props.onAssignmentUpdate(updatedAssignmentData);
        }
      }
    } catch (error) {
      console.error("Error updating assignment:", error);
      showNotification("Failed to update assignment. Please try again.", "error");
    }
  };
  
  return (
    <div>
      <SubmitButton label="Edit" onClick={handleOpen} sx={{margin: '10px 0 0 10px'}} />
      <Modal open={open} onClose={handleClose} sx={modalStyle}>
        <Box sx={modalBoxStyle}>
          <div>
            <Typography
              variant="h4"
              sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
            >
              Edit Assignment
            </Typography>
            <TextField
              margin="normal"
              required
              fullWidth
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
              id="title"
              label="Title"
              name="title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
              id="weighting"
              label="Weighting"
              name="weighting"
              type="number"
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              }}
              value={weight}
              onChange={(e) => setWeight(Number(e.target.value))}
            />
            <TextField
              margin="normal"
              required
              fullWidth
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
              id="marks-available"
              label="Marks Available"
              name="marks-available"
              type="number"
              value={newMarksAvailable}
              onChange={(e) => setNewMarksAvailable(Number(e.target.value))}
            />
            <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-start' }}>
              <Typography sx={{ color: '#5C5C5C', fontSize: '0.875rem' }}>
                Is Auto Marked:
              </Typography>
              <Switch checked={newAutoMark} onChange={(e) => setNewAutoMaked(e.target.checked)} />
            </Box>
            <Typography variant="h6">Submission Period</Typography>
            <LocalizationProvider dateAdapter={AdapterDayjs}>
              <DemoContainer components={['DateTimePicker']}>
                <DateTimePicker
                  label="Start Date *"
                  id="start-date"
                  name="start-date"
                  views={['day', 'month', 'year', 'hours', 'minutes', 'seconds']}
                  format="DD/MM/YYYY HH:mm:ss"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
                  ampm={false}
                  value={dates.startDate}
                  onChange={(newDate) => setDates((prev) => ({ ...prev, startDate: newDate }))}
                />
                <DateTimePicker
                  label="Due Date *"
                  id="due-date"
                  name="due-date"
                  required
                  views={['day', 'month', 'year', 'hours', 'minutes', 'seconds']}
                  format="DD/MM/YYYY HH:mm:ss"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
                  ampm={false}
                  value={dates.endDate}
                  onChange={(newDate) => setDates((prev) => ({ ...prev, endDate: newDate }))}
                />
                <DateTimePicker
                  label="Submission Close Date *"
                  id="close-date"
                  name="close-date"
                  required
                  views={['day', 'month', 'year', 'hours', 'minutes', 'seconds']}
                  format="DD/MM/YYYY HH:mm:ss"
                  sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
                  ampm={false}
                  value={newLateSubmissionDate}
                  onChange={(newDate) => setNewLateSubmissionDate(newDate)}
                />
              </DemoContainer>
            </LocalizationProvider>
            <TextField
              margin="normal"
              required
              fullWidth
              sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
              id="penalty"
              label="Penalty per Day Late"
              name="penalty"
              type="number"
              InputProps={{
                endAdornment: <InputAdornment position="end">%</InputAdornment>,
              }}
              value={newPenalty}
              onChange={(e) => setNewPenalty(Number(e.target.value))}
            />
          </div>
          <div>
            <SubmitButton type="save" label="Save Changes" onClick={handleEditAssignment} />
            <SubmitButton label="Close" onClick={handleClose} />
          </div>
        </Box>
      </Modal>
    </div>
  );
};

export default EditAssignment;
