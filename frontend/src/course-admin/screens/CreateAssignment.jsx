import React from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Button, Switch } from '@mui/material';
import SubmitButton from '../../auth/components/SubmitButton';
import Modal from '@mui/material/Modal';
import TextField from '@mui/material/TextField';
import { InputAdornment } from '@mui/material';
import dayjs from 'dayjs';
import { useNotification } from '../../NotificationContext';
import { DemoContainer } from '@mui/x-date-pickers/internals/demo';
import { LocalizationProvider } from '@mui/x-date-pickers-pro/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import axios from 'axios';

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


const CreateAssignment = (props) => {
  // open/close modal
  const [open, setOpen] = React.useState(false);
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);
  const assCount = props.assCount
  const courseID = props.courseID
  const { showNotification } = useNotification();


  // forms
  const [title, setTitle] = React.useState('');
  const [weighting, setWeighting] = React.useState('');
  const [dates, setDates] = React.useState({ startDate: null, endDate: null });
  const [marksAvailable, setMarksAvailable] = React.useState('')
  const [lateSubmissionDate, setLateSubmissionDate] = React.useState(null)
  const [penalty, setPenalty] = React.useState('')
  const [isAutoMarked, setAutoMarked] = React.useState(false)

  const validateFields = () => {
    if (
      !title.trim() || 
      !weighting || 
      !dates.startDate ||
      !dates.endDate || 
      !marksAvailable || 
      !lateSubmissionDate || 
      !penalty 
    ) {
      return false;
    }
    return true;
  };

  const handleCreateAssignment = async () => {
    try {
      // check all fields are filled in
      if (!validateFields()) {
        showNotification("Please fill in all required fields.", "error");
        return;
      }

      const startDate = new Date(dates.startDate.format('YYYY-MM-DDTHH:mm:ss'));
      const endDate = new Date(dates.endDate.format('YYYY-MM-DDTHH:mm:ss'));
      const closeDate = new Date(lateSubmissionDate.format('YYYY-MM-DDTHH:mm:ss'));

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
      } else if (penalty < 0 || penalty > 100) {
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
      const latestAssignment = await axios.get(`http://localhost:8000/courseadmin/latest_assignment_id`);
      const assignmentID = latestAssignment.data.latestID + 1;
  
      const assignmentData = {
        assignmentID,
        assignmentName: title,
        courseID: courseID,
        weighting: weighting,
        start: dates.startDate ? dates.startDate.format('YYYY-MM-DDTHH:mm:ss') : null,
        end: dates.endDate ? dates.endDate.format('YYYY-MM-DDTHH:mm:ss') : null,
        marksAvailable: marksAvailable,
        lateSubmissionDate: lateSubmissionDate.format('YYYY-MM-DDTHH:mm:ss'),
        penalty: penalty,
        isautomarked: isAutoMarked
      };
  
      console.log(assignmentData);
      const response = await axios.post('http://localhost:8000/courseadmin/add_assignment', null, {
        params: assignmentData
      });
      showNotification(`Assignment '${title}' created successfully`, 'success');
      console.log(response.data);
      window.location.reload();
    } catch (error) {
      showNotification("Error creating assignment", "error");
      console.error("Error creating assignment:", error);
    }
  };
  

  return (
    <div>
      <Button variant="contained" color="primary" onClick={handleOpen} sx={{ textTransform: 'none', bgcolor: '#fede38', borderRadius: '50px', mb: '10px' }} >
        + Add Assignment
      </Button>
      <Modal
        open={open}
        onClose={handleClose}
        sx={modalStyle}
      >
        <Box sx={modalBoxStyle}>
          <div>
            <Typography
              variant="h4"
              sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
            >
              Create Assignment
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
            onChange={e => setTitle(e.target.value)}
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
              value={weighting}
              onChange={e => setWeighting(e.target.value)}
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
              value={marksAvailable}
              onChange={e => setMarksAvailable(e.target.value)}
            />

            <Box sx={{display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'flex-start'}}>
                <Typography
                  sx={{color: '#5C5C5C', fontSize: '0.875rem' }}>
                  Is Auto Marked:
                </Typography>
                <Switch onChange={(e) => setAutoMarked(e.target.checked)}/>
            </Box>

            <Typography
              variant="h6"
            >
              Submission Period
            </Typography>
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
                  value={lateSubmissionDate} 
                  onChange={(newDate) => setLateSubmissionDate(newDate)}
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
              value={penalty}
              onChange={e => setPenalty(e.target.value)}
            />
          </div>
          <div>
          <SubmitButton type='create' label="Create" onClick={handleCreateAssignment} />
            <SubmitButton label="Close" onClick={handleClose} />
          </div>
        </Box>
      </Modal>
    </div>
  );
}

export default CreateAssignment;
