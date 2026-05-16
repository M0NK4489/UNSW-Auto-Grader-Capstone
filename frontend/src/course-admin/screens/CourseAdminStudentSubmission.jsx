import React, { useState, useEffect, useCallback } from 'react';
import Typography from '@mui/material/Typography';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import MenuItem from '@mui/material/MenuItem';
import Select from '@mui/material/Select';
import FormControl from '@mui/material/FormControl';
import InputLabel from '@mui/material/InputLabel';
import { Switch, Box } from '@mui/material';
import { useUser } from '../../UserContext'; // Import the useUser hook
import ChangeSubmissionDateModal from '../components/DateChangeModal';


const CourseAdminStudentSubmission = () => {
  const { studentID, assignmentID } = useParams();
  const { state } = useLocation()
  const courseID = state.courseID
  const [submissionData, setSubmissionData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('');
  const [availableStatuses, setAvailableStatuses] = useState([]);
  const { user } = useUser(); // Access user information
  const navigate = useNavigate();
  const [isELS, setELS] = useState(false)
  const [dateModalOpen, setDateModalOpen] = useState(false);
  const [newDate, setNewDate] = useState(null);
  const [modalType, setModalType] = useState('');
  const [canSubmit, setCanSubmit] = useState(false);
  const isAutoMarked = state.isAutoMarked


  // Calculate time till due or return "LATE"
  const calculateTimeTillDue = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const diffMs = due - now;

    if (diffMs < 0) {
      return "LATE";
    }

    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor((diffMs % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));

    return `${diffDays} days, ${diffHours} hours, ${diffMinutes} minutes`;
  };

  const fetchSubmissionData = useCallback(async () => {
    try {
      const response = await axios.get(`http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/submission`);
      const { Status } = response.data;
      setELS(response.data.Student.ELS);
      setCanSubmit(response.data.CanSubmit);
      setSubmissionData(response.data);
      setStatus(Status);
      if (user.role === 'Course Admin' || user.role === 'Site Admin') {
        setAvailableStatuses(['no submission', 'submitted', 'marking', 'feedback']);
      } else {
        setAvailableStatuses(['marking', 'feedback']);
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to load submission data');
      setLoading(false);
    }
  }, [assignmentID, studentID]);  // Dependencies for useCallback


  // Fetch the submission data
  useEffect(() => { 
    fetchSubmissionData();
  }, [fetchSubmissionData, assignmentID, studentID]); 
  
  const openDateModal = (type) => {
    setModalType(type);
    setDateModalOpen(true);
  };

  const closeDateModal = () => setDateModalOpen(false);


  const handleUpdateDate = async () => {
    try {

      if (!newDate) return;
      const endpoint =
        modalType === 'dueDate'
          ? `http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/duedate`
          : `http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/closedate`;

      console.log(newDate.format('YYYY-MM-DDTHH:mm:ss'))
      console.log(modalType)
      console.log(endpoint)

      await axios.put(endpoint, { newDate: newDate.format('YYYY-MM-DDTHH:mm:ss') });
      setDateModalOpen(false);
      fetchSubmissionData()
    } catch (err) {
      console.error(`Error updating ${modalType}:`, err);
      alert(`Failed to update ${modalType}`);
    }
  };

  // Update submission status
  const handleStatusChange = async (newStatus) => {
    try {
      await axios.put(`http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/status`, {
        status: newStatus,
      });
      setStatus(newStatus); // update the frontend state
    } catch (err) {
      setError('Failed to update submission status');
    }
  };

  const handleELSSwitchChange = async (event) => {
    const newELSStatus = event.target.checked;
    try {
      await axios.put(`http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/els`, {
        els: newELSStatus,
      });
      setELS(newELSStatus);
    } catch (err) {
      setError('Failed to update ELS status');
    }
  };

  const handleCanSubmitSwitchChange = async (event) => {
    const newCanSubmit = event.target.checked;
    console.log(newCanSubmit)
    try {
      await axios.put(`http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/cansubmit`, {
        canSubmit: newCanSubmit,
      });
      setCanSubmit(newCanSubmit);
    } catch (err) {
      setError('Failed to update CanSubmit');
    }
  };


  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>{error}</Typography>;

  // Destructure the data for easier access
  const {
    CourseNumber,
    AssignmentName,
    DueDate,
    SubmissionFiles,
    SubmissionDate,
    Marks,
    Feedback,
    Weighting,
    Student,
    SubmissionCloseDate,
    MarksAvailable,
  } = submissionData || {};

  const timeTillDue = calculateTimeTillDue(DueDate);

  const timeTillClose = calculateTimeTillDue(SubmissionCloseDate);

  // Handle navigation for both tutor and course admin based on user role
  const handleMarkSubmission = (assignmentID, studentID) => {
    const rolePath = user.role === 'tutor' ? 'tutor' : 'courseadmin';
    navigate(`/${rolePath}/assignment/${assignmentID}/student/${studentID}/mark`);
  };


  // Function to fetch file paths and handle file downloads
  const handleDownloadFile = async (fileId) => {
    try {
        const response = await axios.get(`http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/submission_files`);
        const filePaths = response.data; 
        if (filePaths.length > 0) {
            const encodedFilePath = encodeURIComponent(filePaths[0]);
            const url = `http://localhost:8000/download/submission_file/?file_path=${encodedFilePath}`;
            window.open(url, '_blank');
        } else {
            console.log('No files to download');
        }
    } catch (err) {
        console.error('Error fetching file path:', err);
        alert('Failed to download file');
    }
  };



  if (loading) return <Typography>Loading...</Typography>;
  if (error) return <Typography>{error}</Typography>;

  return (

    <div style={{ padding: '20px', maxWidth: '900px', margin: 'auto' }}>
      {/* Assignment Information */}
      <div style={{ marginBottom: '20px' }}>
        <Typography variant="h3" sx={{ fontWeight: 'bold', color: '#2c3e50' }}>
          {`${CourseNumber} - ${AssignmentName}`} {/* Combine CourseNumber and AssignmentName */}
        </Typography>
        <Typography variant="h6" sx={{ color: '#2c3e50', marginTop: '10px' }}>
          {Student?.StudentName} ({Student?.StudentZID})
        </Typography>
        <Stack direction="row" spacing={1} alignItems="center">
          <Typography variant="h6" sx={{ color: '#2c3e50' }}>ELS</Typography>
          <Switch checked={isELS} onChange={handleELSSwitchChange} disabled={user.role !== 'Course Admin' && user.role !== 'Site Admin'} />
          <Typography variant="h6" sx={{ color: '#2c3e50' }}> Can Submit</Typography>
          <Switch checked={canSubmit} onChange={handleCanSubmitSwitchChange} disabled={user.role !== 'Course Admin' && user.role !== 'Site Admin'} />
        </Stack>
        <Typography variant="h6" sx={{ color: '#34495e', marginTop: '10px' }}>
          Assignment Weight: {Weighting}%
        </Typography>
      </div>

      <Stack direction="row" spacing={2} alignItems="center" sx={{justifyContent:"space-between"}}>
        <Typography variant="body1" sx={{ fontWeight: '500', fontSize: '18px', color: '#34495e' }}>
          Due Date: {new Date(DueDate).toLocaleString()}
        </Typography>
        {(user.role === 'Course Admin' || user.role === 'Site Admin') && (
          <Box sx={{ marginTop: '20px' }}>
            <Stack direction="row" spacing={2}>
              <Button
                variant="contained"
                color="primary"
                sx={{ textTransform: 'none', borderRadius: '20px' }}
                onClick={() => openDateModal('dueDate')}>
                Change Due Date
              </Button>
            </Stack>
          </Box>
        )}
      </Stack>
      <Chip
          label={
            <Typography variant="body1" sx={{
              fontWeight: 'bold',
              whiteSpace: "normal",
              wordBreak: "break-word",
              textAlign: "center",
            }}>
              Time Till Due: {timeTillDue}
            </Typography>
          }
          sx={{
            backgroundColor: timeTillDue === 'LATE' ? '#e74c3c' : '#2ecc71',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px',
            padding: '5px 10px',
            maxWidth: "400px",
            height: "auto",
            display: "flex",
            alignItems: "center",
            marginBottom: "15px"
          }}
        />

      <Stack direction="row" spacing={2} alignItems="center" sx={{justifyContent:"space-between"}}>
        <Typography variant="body1" sx={{ fontWeight: '500', fontSize: '18px', color: '#34495e' }}>
          Submission Close Date: {new Date(SubmissionCloseDate).toLocaleString()}
        </Typography>
        {(user.role === 'Course Admin' || user.role === 'Site Admin') && (
          <Box sx={{ marginTop: '20px' }}>
            <Stack direction="row" spacing={2}>
              <Button
                variant="contained"
                color="primary"
                sx={{ textTransform: 'none', borderRadius: '20px' }}
                onClick={() => openDateModal('submissionCloseDate')}>
                  Change Close Date
              </Button>
            </Stack>
          </Box>
        )}
      </Stack>
      <Chip
          label={
            <Typography variant="body1" sx={{
              fontWeight: 'bold',
              whiteSpace: "normal",
              wordBreak: "break-word",
              textAlign: "center",
            }}>
              Time Till Close: {timeTillClose}
            </Typography>
            
          }
          sx={{
            backgroundColor: timeTillClose === 'LATE' ? '#e74c3c' : '#2ecc71',
            color: 'white',
            fontWeight: 'bold',
            fontSize: '16px',
            padding: '5px 10px',
            maxWidth: "400px",
            height: "auto",
            display: "flex",
            alignItems: "center",
          }}
        />

      {/* Display submission log */}
      <Paper elevation={1} sx={{ p: 2, borderRadius: '8px', marginTop: '20px', backgroundColor: '#f7f7f7' }}>
        <Typography variant="h5" sx={{fontWeight: 'bold'}}>Submission Log</Typography>
        <Stack direction="column" spacing={2} sx={{ marginTop: 2 }}>
          <div>
            <Typography variant="body1" sx={{ color: '#7f8c8d' }}>
              Submission Date: {SubmissionDate ? new Date(SubmissionDate).toLocaleString() : 'No submission yet'}
            </Typography>

            {/* Spacer gap */}
            <Box sx={{ height: '20px' }}></Box>

            <div>
              {SubmissionDate ? (
                SubmissionFiles.map((file, index) => (
                  <div key={index} style={{ marginBottom: '10px' }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: '100%' }}>
                      <Typography
                        variant="body2"
                        style={{ color: '#2980b9', textDecoration: 'underline', cursor: 'pointer' }}
                        onClick={() => handleDownloadFile(file.FilePath)}
                      >
                        {file.FileName}
                      </Typography>
                      <Box>
                        <Button
                          variant="contained"
                          color="primary"
                          sx={{ textTransform: 'none', borderRadius: '20px', marginRight: '10px' }}
                          disabled={!isAutoMarked}
                          onClick={() => {
                            navigate(`/student/course/${courseID}/${assignmentID}/autotests`, {
                              state: { StudentZID: Student?.StudentZID },
                            });
                          }}
                        >
                          View Autotests
                        </Button>
                        <Button
                          variant="contained"
                          color="primary"
                          sx={{ textTransform: 'none', borderRadius: '20px' }}
                          onClick={() => handleMarkSubmission(assignmentID, studentID)}
                        >
                          Mark Submission
                        </Button>
                      </Box>
                    </Stack>
                  </div>
                ))
              ) : (
                <div>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ width: '100%' }}>
                    <Typography>No submissions currently</Typography>
                    <Box>
                      <Button
                        variant="contained"
                        color="primary"
                        sx={{ textTransform: 'none', borderRadius: '20px' }}
                        onClick={() => handleMarkSubmission(assignmentID, studentID)}
                      >
                        Mark Submission
                      </Button>
                    </Box>
                  </Stack>
                </div>
              )}
            </div>
          </div>
        </Stack>
      </Paper>



      {/* Marks and Feedback Section */}
      <Stack direction="column" spacing={2} sx={{ padding: '10px', marginTop: '20px' }}>
        {/* Combine Final Marks as a single line */}
        <Typography variant="body1" sx={{ fontWeight: '500', marginBottom: '10px', fontSize: '18px' }}>
          Final Mark: {Marks ? `${Marks} / ${MarksAvailable}` : 'Not graded yet'}
        </Typography>

        <Paper elevation={1} sx={{ p: 2, borderRadius: '8px', backgroundColor: '#f7f7f7' }}>
          <Typography variant="h6" sx={{ fontWeight: 'bold', marginBottom: '10px' }}>
            Feedback
          </Typography>
          <Typography variant="body1" sx={{ marginBottom: '10px' }}>
            {Feedback ? Feedback : 'No feedback available'}
          </Typography>
        </Paper>

        {/* Status Dropdown */}
        <FormControl fullWidth sx={{ marginTop: '20px' }}>
          <InputLabel id="submission-status-label">Submission Status</InputLabel>
          <Select
            labelId="submission-status-label"
            id="submission-status"
            value={status}
            label="Submission Status"
            onChange={(e) => handleStatusChange(e.target.value)}
            sx={{ width: '200px' }}
          >
            {availableStatuses.map((statusOption) => (
              <MenuItem key={statusOption} value={statusOption}>
                {statusOption}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Stack>

      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '20px' }}>
        <Button
          variant="contained"
          color="primary"
          sx={{ textTransform: 'none', borderRadius: '30px', fontWeight: 'bold' }}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>
      </div>

      <ChangeSubmissionDateModal
        open={dateModalOpen}
        onClose={closeDateModal}
        onSubmit={handleUpdateDate}
        newSubmissionDate={newDate}
        setNewSubmissionDate={setNewDate}
      />

    </div>
  );
};

export default CourseAdminStudentSubmission;