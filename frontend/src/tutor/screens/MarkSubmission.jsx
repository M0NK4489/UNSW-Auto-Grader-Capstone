import React, { useState, useEffect } from 'react';
import Typography from '@mui/material/Typography';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Button from '@mui/material/Button';
import Box from '@mui/material/Box';
import Paper from '@mui/material/Paper';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';

const MarkSubmission = () => {
  const navigate = useNavigate();
  const { studentID, assignmentID } = useParams();
  const [totalMarks, setTotalMarks] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [marksAvailable, setMarksAvailable] = useState(null);
  const [dueDate, setDueDate] = useState(null);
  const [lateCounter, setLateCounter] = useState({ days: 0, hours: 0, minutes: 0 });
  const [penaltyRatePerDay, setPenaltyRatePerDay] = useState(0);
  const [fileContent, setFileContent] = useState(null);
  const [fileType, setFileType] = useState('text');
  const [submissionFiles, setSubmissionFiles] = useState([]);
  const [fileId, setFileId] = useState(null); 
  const [penaltyDays, setPenaltyDays] = useState(0); 

  const calculateLateTime = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const timeDifference = now - due;
    if (timeDifference > 0) {
      const lateDays = Math.floor(timeDifference / (1000 * 60 * 60 * 24));
      const lateHours = Math.floor((timeDifference % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
      const lateMinutes = Math.floor((timeDifference % (1000 * 60 * 60)) / (1000 * 60));
      return { days: lateDays, hours: lateHours, minutes: lateMinutes };
    }
    return { days: 0, hours: 0, minutes: 0 };
  };

  const calculatePenaltyDays = (dueDate) => {
    const now = new Date();
    const due = new Date(dueDate);
    const timeDifference = now - due;
  
    if (timeDifference > 0) {
      return Math.ceil(timeDifference / (1000 * 60 * 60 * 24)); // Round up to nearest whole day
    }
  
    return 0; // Not late
  };

  // Fetch submission details
  // Fetch submission details
  useEffect(() => {
    const fetchSubmissionData = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/submission_marking`
        );

        console.log(response.data);
        const { Marks, Feedback, MarksAvailable, DueDate, Penalty, fileId } = response.data;

        if (Marks !== null) setTotalMarks(Marks);
        if (Feedback !== null) setFeedback(Feedback);
        if (MarksAvailable !== null) setMarksAvailable(MarksAvailable);
        if (DueDate) {
          setDueDate(new Date(DueDate));
          const { days, hours, minutes } = calculateLateTime(DueDate);
          setLateCounter({ days, hours, minutes });

          // Calculate and update penalty days
          const calculatedPenaltyDays = calculatePenaltyDays(DueDate);
          setPenaltyDays(calculatedPenaltyDays);
        }
        if (Penalty !== null) setPenaltyRatePerDay(Penalty / 100);

        // Store fileId for fetching file contents
        if (fileId) setFileId(fileId);
      } catch (error) {
        console.error('Error fetching submission data:', error);
      }
    };
    fetchSubmissionData();
  }, [assignmentID, studentID]);

  // Fetch submission files
  useEffect(() => {
    const fetchSubmissionFiles = async () => {
      if (!fileId) return; // Only proceed if fileId is available
      try {
        const response = await axios.get(`http://localhost:8000/student/assignments/submissions/${fileId}`);
        console.log("Fetched zip contents:", response.data);
        setSubmissionFiles(response.data.files || []); // Assuming 'files' contains the list of file names
      } catch (error) {
        console.error("Error fetching zip contents:", error);
      }
    };
    fetchSubmissionFiles();
  }, [fileId]);

  const fetchFileContent = async (fileId, fileName) => {
    try {
      const response = await axios.get(
        `http://localhost:8000/student/assignments/submissions/${fileId}/${encodeURIComponent(fileName)}`,
        { responseType: 'blob' }
      );

      const contentType = response.headers['content-type'];
      if (contentType.startsWith('image/')) {
        const imageUrl = URL.createObjectURL(response.data);
        setFileType('image');
        setFileContent(imageUrl);
      } else if (contentType.startsWith('text/')) {
        const text = await response.data.text();
        setFileType('text');
        setFileContent(text);
      } else {
        setFileType('other');
        setFileContent('Cannot display this file type.');
      }
    } catch (err) {
      console.error('Error fetching file content:', err);
      setFileContent('Error loading file content.');
    }
  };

  const penaltyPercentage = penaltyDays * penaltyRatePerDay;
  const correctedFinalMark = totalMarks ? totalMarks * (1 - penaltyPercentage) : 0;

  const handleFinalizeMark = async () => {
    try {
      await axios.post(`http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${studentID}/finalize`, {
        marks: correctedFinalMark,
        feedback,
      });
      navigate(-1);
    } catch (error) {
      console.error('Error finalizing marks:', error);
    }
  };

  // Function to fetch file paths and handle file downloads
  const handleDownloadAllFiles = async () => {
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

  return (
    <div style={{ padding: '20px', maxWidth: '900px', margin: 'auto' }}>
    <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#2c3e50', marginBottom: '20px' }}>
        Submission Marking
      </Typography>

      <Paper elevation={1} sx={{ p: 3, borderRadius: '8px', backgroundColor: '#f7f7f7', marginBottom: '20px' }}>
        <Box
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '10px',
          }}
        >
          <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
            Files
          </Typography>
          {submissionFiles.length > 0 && (
            <Button
              variant="contained"
              color="primary"
              sx={{ textTransform: 'none', borderRadius: '20px', fontWeight: 'bold' }}
              onClick={handleDownloadAllFiles}
            >
              Download All Files
            </Button>
          )}
        </Box>
        <ul>
          {submissionFiles.length > 0 ? (
            submissionFiles.map((fileName) => (
              <li key={fileName}>
                <Button
                  variant="text"
                  onClick={() => {
                    if (fileContent && fileType === 'text') {
                      setFileContent(null); 
                    } else {
                      fetchFileContent(fileId, fileName); // Fetch and display file content
                    }
                  }}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 'bold',
                    color: 'blue', 
                    textDecoration: 'underline', 
                  }}
                >
                  {fileContent && fileType === 'text' ? '< ' : 'v '} {/* Toggle indicator */}
                  {fileName}
                </Button>
              </li>
            ))
          ) : (
            <Typography variant="body2" sx={{ color: '#7f8c8d' }}>
              NO SUBMISSION
            </Typography>
          )}
        </ul>
        {fileContent && (
          <Paper
            elevation={3}
            sx={{
              height: '300px', 
              overflow: 'auto', // Enable scrolling
              padding: '10px',
              backgroundColor: 'white', 
              marginTop: '10px',
              border: '1px solid #ccc',
              borderRadius: '5px',
            }}
          >
            {fileType === 'text' ? (
              <Typography
                variant="body1"
                sx={{
                  whiteSpace: 'pre-wrap',
                  wordBreak: 'break-word',
                  fontFamily: 'monospace', 
                }}
              >
                {fileContent}
              </Typography>
            ) : fileType === 'image' ? (
              <img src={fileContent} alt="submission content" style={{ maxWidth: '100%', height: 'auto' }} />
            ) : (
              <Typography variant="body2" sx={{ color: 'red' }}>
                Cannot display this file type.
              </Typography>
            )}
          </Paper>
        )}
      </Paper>



      {/* Marking and Feedback Section */}
      <Stack direction="row" spacing={2} alignItems="center" sx={{ marginBottom: '20px' }}>
        <TextField
          label="Total Marks"
          name="total-mark"
          variant="outlined"
          type="number"
          value={totalMarks ?? ''}
          onChange={(e) => {
            const value = Math.min(Number(e.target.value), marksAvailable || 0);
            setTotalMarks(value);
          }}
          sx={{ width: '150px' }}
          inputProps={{ max: marksAvailable }}
        />
        {marksAvailable !== null && (
          <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
            / {marksAvailable}
          </Typography>
        )}
      </Stack>

      <Stack direction="row" spacing={2} alignItems="center" sx={{ marginBottom: '20px' }}>
        <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
          Days Late: {lateCounter.days} day(s) {lateCounter.hours} hour(s) {lateCounter.minutes} minute(s)
        </Typography>
        <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#e74c3c' }}>
          Late Penalty: -{(penaltyPercentage * 100).toFixed(2)}% (at {(penaltyRatePerDay * 100).toFixed(2)}% per day)
        </Typography>
      </Stack>

      {lateCounter.days > 0 && (
        <Typography variant="body1" sx={{ fontWeight: 'bold', marginBottom: '20px' }}>
          Corrected Final Mark: <span style={{ color: '#e74c3c' }}>{correctedFinalMark.toFixed(2)}</span> / {marksAvailable}
        </Typography>
      )}

      <TextField
        label="Feedback"
        name="feedback"
        variant="outlined"
        multiline
        rows={4}
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
        sx={{ width: '100%', marginBottom: '20px' }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '10px' }}>
        <Button
          variant="contained"
          color="primary"
          sx={{ textTransform: 'none', borderRadius: '30px', fontWeight: 'bold' }}
          onClick={() => navigate(-1)}
        >
          Back
        </Button>

        <Button
          type="finalize-mark"
          variant="contained"
          color="secondary"
          sx={{ textTransform: 'none', borderRadius: '30px', fontWeight: 'bold' }}
          onClick={handleFinalizeMark}
        >
          Finalize Mark (Mark: {correctedFinalMark.toFixed(2)}/{marksAvailable})
        </Button>
      </div>
    </div>
  );
};

export default MarkSubmission;
