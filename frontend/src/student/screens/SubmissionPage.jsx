import React from 'react';
import Typography from '@mui/material/Typography';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { useUser } from '../../UserContext';
import { useState, useEffect } from 'react';

import Chip from '@mui/material/Chip';
import Stack from '@mui/material/Stack';
import Button from '@mui/material/Button';
import Paper from '@mui/material/Paper';
import { Box, Card, Snackbar, Alert } from '@mui/material';

import PropTypes from 'prop-types';
import LinearProgress from '@mui/material/LinearProgress';

import { formatDate, formatTime, formatDateTime, timeTillSubmission } from '../utils/datetime';
import { fetchSubmissions } from '../utils/fetch_submissions';
import Popup from '../components/submitFilePopup';
import SubmitButton from '../../auth/components/SubmitButton';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';
import DeleteForeverIcon from '@mui/icons-material/DeleteForever';

const SubmissionPage = () => {
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { courseID, assignmentID } = useParams();
  const [assignmentInfo, setAssignmentInfo] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [canSubmit, setCanSubmit] = useState(true)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const { user } = useUser();
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [expandedFiles, setExpandedFiles] = useState({}); // Tracks files in each expanded submission

  const [tutors, setTutors] = useState('');
  const [expandedSubmissionId, setExpandedSubmissionId] = useState(null); // Use fileId instead
  const [fileContents, setFileContents] = useState({}); // Object to store content per fileId
  const [latestFileId, setLatestFileId] = useState(null);
  const [openFiles, setOpenFiles] = useState({});

  const [feedback, setFeedback] = useState('');
  const [feedbackVisible, setFeedbackVisible] = useState(false)

  const [progress, setProgress] = React.useState(0);
  const navigate = useNavigate();

  function LinearProgressWithLabel(props) {
    const progressPercentage = (props.value / assignmentInfo.MarksAvailable) * 100;

    return (
      <Box sx={{ display: 'flex', alignItems: 'center', mr:'4' }}>
        <Box sx={{ width: '100%', mr: 2 }}>
          <LinearProgress variant="determinate" value={progressPercentage} />
        </Box>
        <Box sx={{ minWidth: 35 }}>
          <Typography variant="body1" sx={{ color: 'text.secondary' }}>
            {`${Math.round(props.value)}/${assignmentInfo.MarksAvailable}`}
          </Typography>
        </Box>
      </Box>
    );
  }
  
  LinearProgressWithLabel.propTypes = {
    /**
     * The value of the progress indicator for the determinate and buffer variants.
     * Value between 0 and 100.
     */
    value: PropTypes.number.isRequired,
  };


// Fetch all submissions for the student
const fetchAssignmentSubmissions = async () => {
  try {
    const [submissionsData, canSubmit, feedbackVisible] = await Promise.all([
      axios.get(`http://localhost:8000/student/${user.zid}/assignments/${assignmentID}/detailed_submissions`),
      axios.get(`http://localhost:8000/student/${user.zid}/assignments/${assignmentID}/can_submit`),
      axios.get(`http://localhost:8000/student/assignments/${assignmentID}/feedback_visible`)
    ])
    console.log('Submissions data:', submissionsData.data);
    console.log('Can Submit', canSubmit.data)
    console.log('Feedback Visible', feedbackVisible.data)

    setSubmissions(submissionsData.data);
    setCanSubmit(canSubmit.data)
    setFeedbackVisible(feedbackVisible.data)

    if (submissionsData.data.length > 0) {
      // Assuming submissions are sorted by submissionDate descending
      const latestSubmission = submissionsData.data[0];
      setLatestFileId(latestSubmission.fileId);
    }
  } catch (err) {
    console.error('Error fetching submissions:', err);
    setErrorMessage('Failed to fetch submission details, contact course admin / IT desk');
    setOpenSnackbar(true);
  }
};

// Fetch files inside a specific zip submission
const fetchZipContents = async (fileId) => {
  try {
    const response = await axios.get(`http://localhost:8000/student/assignments/submissions/${fileId}`);
    console.log(`fetch zip contents:`, response.data);
    return response.data?.files || []; // Return an empty array if files is missing
  } catch (err) {
    console.error("Error fetching zip contents:", err);
    setErrorMessage('Failed to fetch zip contents, contact course admin / IT desk');
    setOpenSnackbar(true);
    return [];
  }
};

// Fetch content of a specific file in the zip
const fetchFileContent = async (fileId, fileName) => {
  try {
    const response = await axios.get(
      `http://localhost:8000/student/assignments/submissions/${fileId}/${encodeURIComponent(fileName)}`,
      {
        responseType: 'blob', // Important for binary data
      }
    );

    // Determine the content type
    const contentType = response.headers['content-type'];

    if (contentType.startsWith('image/')) {
      // For image files, create a blob URL
      const blobUrl = URL.createObjectURL(response.data);
      setFileContents((prev) => ({
        ...prev,
        [fileId]: {
          ...prev[fileId],
          [fileName]: {
            type: 'image',
            content: blobUrl,
          },
        },
      }));
    } else if (contentType.startsWith('text/')) {
      // For text files, read the blob as text
      const text = await response.data.text();
      setFileContents((prev) => ({
        ...prev,
        [fileId]: {
          ...prev[fileId],
          [fileName]: {
            type: 'text',
            content: text,
          },
        },
      }));
    } else {
      // For other file types
      setFileContents((prev) => ({
        ...prev,
        [fileId]: {
          ...prev[fileId],
          [fileName]: {
            type: 'other',
            content: 'Cannot display this file type.',
          },
        },
      }));
    }
  } catch (err) {
    console.error('Error fetching file content:', err);
    setErrorMessage('Failed to file contents, contact course admin / IT desk');
    setOpenSnackbar(true);
  }
};

// Handle expand/collapse and load files for submission
const handleExpandClick = async (fileId) => {
  if (expandedSubmissionId === fileId) {
    setExpandedSubmissionId(null); // Collapse if already expanded
  } else {
    setExpandedSubmissionId(fileId); // Expand selected submission
    const files = await fetchZipContents(fileId);
    setExpandedFiles((prev) => ({
      ...prev,
      [fileId]: files, // Store fetched files for each submission
    }));
  }
};

const handleFileClick = async (submissionId, fileName) => {
  const isOpen = openFiles[submissionId]?.[fileName] || false;

  if (isOpen) {
    // Close the file
    setOpenFiles((prev) => ({
      ...prev,
      [submissionId]: {
        ...prev[submissionId],
        [fileName]: false,
      },
    }));
  } else {
    // Open the file
    // Fetch content if not already fetched
    if (
      !fileContents[submissionId] ||
      !fileContents[submissionId][fileName]
    ) {
      await fetchFileContent(submissionId, fileName);
    }

    // Set the file as open
    setOpenFiles((prev) => ({
      ...prev,
      [submissionId]: {
        ...prev[submissionId],
        [fileName]: true,
      },
    }));
  }
};

// Function to fetch teaching periods from the backend
const fetchAssignment = async () => {
    try {
      const response = await axios.get('http://localhost:8000/student/get_assignment', {
        params: {
            courseID: courseID,
            assignment_id: assignmentID,
            zid: user.zid
        }
      });
      console.log('fetchAssignment data:', response.data);
      console.log ('user: ',user)
      setAssignmentInfo(response.data);
      setLoading(false);
    } catch (err) {
      console.error("Error fetching Assignment:", err);
      console.error("Error details:", err.response || err.message);  // Add more detailed logging
      setErrorMessage('Failed to fetch assignments, contact course admin / IT desk');
      setOpenSnackbar(true);
      setLoading(false);
    }
};

const fetchMarks = async () => {
  try {
    const marksResponse = await axios.get('http://localhost:8000/student/assignment/grade', {
      params: {
          zid: user.zid,
          assignment_id: assignmentID,
      }
    });
    // console.log ('marks response:', marksResponse.data)
    const grade = typeof marksResponse.data === 'number' ? marksResponse.data : 0; // Default to 0 if it's not a number
    setProgress(grade)
  } catch (err) {
    console.error("Error fetching marks:", err);
    setErrorMessage('Failed to fetch marks, contact course admin / IT desk');
    setOpenSnackbar(true);
  }
}

const fetchFeedback = async () => {
  try {
    const feedbackResponse = await axios.get('http://localhost:8000/student/assignment/feedback', {
      params: {
          zid: user.zid,
          assignment_id: assignmentID,
      }
    });
    const feedback = typeof feedbackResponse.data === 'string' ? feedbackResponse.data : '';
      // Check for placeholder messages from the backend
      if (feedback === "No record found for the specified student and assignment." || 
        feedback === "No feedback available yet") {
        setFeedback(''); // Set feedback to an empty string if a placeholder message
    } else {
        setFeedback(feedback);
    }
  } catch (err){
    console.error("Error fetching feedback:", err);
    setErrorMessage('Failed to fetch feedback');
    setOpenSnackbar(true);
  }
}

const fetchTutors = async () => {
  if (submissions.length > 0) { // Check if submissions is non-empty
    try {
      const tutorResponse = await axios.get('http://localhost:8000/student/get_tutor_details', {
        params: {
            zid: user.zid,
            submission_id: submissions[0].submissionId,
            assignment_id: assignmentID,
        }
      });
      console.log('tutor response:', tutorResponse.data);
      setTutors(tutorResponse.data);
    } catch (err) {
      console.error("Error fetching tutors:", err);
      setErrorMessage('Failed to fetch tutors, contact course admin / IT desk');
      setOpenSnackbar(true);
    }
  }
};

const handleCloseSnackbar = () => {
  setOpenSnackbar(false)
}

// Downloads submission file for student if needed
const downloadFile = (filePath) => {
  window.location.href = `http://localhost:8000/download/submission_file?file_path=${encodeURIComponent(filePath)}`;
};

  useEffect(() => {
    fetchAssignment();
  }, []); // Empty dependency to run on mount

  useEffect(() => {
    fetchAssignmentSubmissions();
  }, [user.zid, assignmentID]);

  useEffect(() => {
    fetchMarks();
    fetchFeedback();
  }, [assignmentInfo]);

  useEffect(() => {
    if (assignmentInfo || submissionSuccess) {
      fetchAssignmentSubmissions();
      setSubmissionSuccess(false);
    }
  }, [assignmentInfo, submissionSuccess]);

  useEffect(() => {
    fetchTutors();
  }, [submissions]);

  
  const openPopup = () => {
    setIsPopupOpen(true);
  };

  const closePopup = () => {
    setIsPopupOpen(false);
  };

  const deleteSubmission = async (filePath) => {
    console.log(filePath)
    try {
      const response = await axios.delete(`http://localhost:8000/student/delete_submission`, {
        params: { file_path: filePath }
      });
      console.log(response.data.message);
      setSubmissionSuccess(true);
    } catch (err) {
      console.error('Error deleting submission:', err);
    }
  };


  if (loading) return <Typography>Loading...</Typography>;
  // if (error) return <Typography color="error">{error}</Typography>;

  return (
    <Box sx={{
      display:'flex',
      flexDirection:'column',
      gap:'20px',
    }}>
    {/* Beginning of Submission Page */}
    {/* Header, Course Name, Assignment Name, Due Date */}
    {assignmentInfo ? (
      <>
        <Box sx={{
          display:'flex',
          flexDirection:'column',
          // mb:'20px',
        }}>
          <Typography variant="body_h1">{assignmentInfo.CourseNumber}</Typography>
          <Typography variant="body_h1" sx={{
            fontSize:'22px',
            color:'#c6c6c6'
          }}>{assignmentInfo.CourseName}</Typography>
        </Box>


        <Box sx={{
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'space-between'
        }}>
          <Box sx={{
            // mb:'20px'
          }}>
            <Typography variant="body2" sx={{
              fontSize:'20px',
            }}>Assignment: {assignmentInfo.assignment_name}</Typography>
            <Stack direction="row" alignItems="center" spacing={2}>
              <Typography variant="body1">Due {formatTime(assignmentInfo.assignment_end)}&nbsp;&nbsp;{formatDate(assignmentInfo.assignment_end)}</Typography>
              <Chip
                label={timeTillSubmission(assignmentInfo.assignment_end)}
                style={{
                  backgroundColor: timeTillSubmission(assignmentInfo.assignment_end).includes('early') ? '#b8ec7c' : '#ff726f',
                  color: 'black'
                }}
              />
            </Stack>
          </Box>
            {console.log(canSubmit)}
          <SubmitButton
          variant="contained"
          color="primary"
          label="Upload File"
          sx={{
            margin: '20px 0',
          }}
          onClick={openPopup}
          disabled={!canSubmit}
          />
        </Box>

        {/* Submission Box - Contents */}
        <Box>
         
          {/* Submission Log */}
          <Card 
            elevation={0} // Removes shadow
            sx ={{
              padding: '20px',
              mt:'10px',
              border: '1px solid #ddd',
              borderRadius:'20px'
          }}>
            <Box sx={{mb: '20px'}}>
              <Typography variant="body_h1" sx={{ fontSize: '24px' }}>Submission Log</Typography>
            </Box>
          {submissions.length > 0 ? (
            <Stack spacing={2} sx={{ marginTop: 0 }}>
              {/* Submission Entries */}
              {submissions.map((submission) => (
                <Paper 
                  key={submission.fileId} 
                  elevation={0} 
                  sx={{ 
                    p: 2, 
                    display:'flex', 
                    flexDirection:'column', 
                    borderRadius: '10px', 
                    border: submission.fileId === latestFileId ? '0px' :'0.5px solid #ddd',
                    marginTop: '10px',
                    backgroundColor: submission.fileId === latestFileId ? '#e0f7e0' : 'inherit',
                  }}>
                  <Box sx={{display: 'flex', flexDirection:'row', justifyContent:'space-between'}}>
                    <Box sx={{display:'flex', flexDirection:'column'}}>
                      <Box sx={{display:'flex', flexDirection:'row', gap:'10px'}}>
                        <Typography variant="body1">
                          {submission.submissionDate ? `Submission Date: ${formatDateTime(submission.submissionDate)}` : 'No submission date available'}
                        </Typography>
                        {submission.fileId === latestFileId && (
                          <Chip label="Latest" color="success" size="small" />
                        )}
                      </Box>
                      <Typography variant="body1">File Name: {submission.fileName}</Typography>
                    </Box>
                    <Box sx={{display: 'flex', gap:'10px'}}>
                      <SubmitButton
                        variant="contained"
                        color="primary"
                        label="Download"
                        sx={{
                          margin: '4px',
                        }}
                        onClick={() => downloadFile(submission.filePath)} // Call the download function
                      />
                      <SubmitButton
                        variant="contained"
                        label={expandedSubmissionId === submission.fileId ? "Hide Files" : "View Files"}
                        color="primary"
                        onClick={() => handleExpandClick(submission.fileId)}
                        sx={{margin:'4px'}}
                      />
                      <SubmitButton
                        icon = <DeleteForeverIcon/>
                        variant="contained"
                        label="Delete"
                        color="#ff6d6d"
                        sx={{
                          textTransform: 'none',
                          margin: '4px',
                          // borderRadius: '15px',
                          // border: '1.5px solid #ff6d6d',
                          backgroundColor: '#ff6d6d',
                          color: 'white',
                          '&:hover': {
                            backgroundColor: '#cd5c5c',
                            color: '#d2d2d2',
                          },
                        }}
                        onClick={() => deleteSubmission(submission.filePath)}
                      />
                    </Box>
                  </Box>
                  
                  <Box>
                  {/* Show list of files if submission is expanded */}
                  {expandedSubmissionId === submission.fileId && expandedFiles[submission.fileId] && (
                    <ul style={{ marginTop: '10px' }}>
                      {expandedFiles[submission.fileId].map((fileName) => (
                        <li key={fileName}>
                          <Button
                            variant="text"
                            onClick={() => handleFileClick(submission.fileId, fileName)}
                            sx={{
                              color: 'secondary.main',
                              textTransform: 'none',
                              fontWeight: 'bold',
                              padding: '10',
                              '&:hover': {
                                backgroundColor: 'transparent',
                                textDecoration: 'underline',
                              },
                            }}
                          >
                            {openFiles[submission.fileId]?.[fileName] ? '<' : '>'} {fileName}
                          </Button>
                          {/* Display the selected file content */}
                          {openFiles[submission.fileId]?.[fileName] &&
                            fileContents[submission.fileId] && 
                            fileContents[submission.fileId][fileName] && (
                              <Paper
                              elevation={3}
                              sx={{
                                p: 2,
                                borderRadius: '8px',
                                marginTop: '10px',
                                maxHeight: '300px',
                                overflow: 'auto',
                                backgroundColor: '#ffffff',
                              }}
                              >
                                {fileContents[submission.fileId][fileName].type === 'text' ? (
                                  <Typography
                                    variant="body1"
                                    sx={{
                                      whiteSpace: 'pre-wrap',
                                      wordBreak: 'break-word',
                                      fontFamily: 'monospace',
                                      fontWeight: 'normal',
                                      fontSize: '14px',
                                    }}
                                  >
                                  {fileContents[submission.fileId][fileName].content}
                                </Typography>
                                ) : fileContents[submission.fileId][fileName].type === 'image' ? (
                                  <img
                                    src={fileContents[submission.fileId][fileName].content}
                                    alt={fileName}
                                    style={{ maxWidth: '100%', height: 'auto' }}
                                  />
                                ) : (
                                  <Typography
                                    variant="body2"
                                    sx={{
                                      whiteSpace: 'pre-wrap',
                                      wordBreak: 'break-word',
                                      fontFamily: 'monospace', // For code-like appearance
                                      fontSize: '14px',        // Adjust font size
                                      lineHeight: '1.5',       // Adjust line height
                                      color: '#333333',        // Adjust text color
                                      padding: '10px',         // Add padding inside the text area
                                      backgroundColor: '#fafafa', // Optional: Light background for contrast
                                      borderRadius: '5px',     // Optional: Round the corners
                                    }}
                                  >
                                    {fileContents[submission.fileId][fileName].content}
                                  </Typography>
                                )}
                              </Paper>
                          )}
                        </li>
                      ))}
                    </ul>
                  )}
                  </Box>
                </Paper>
              ))}
            </Stack>
            
          ) : (
            <Typography>No submissions have been made</Typography>
          )}
          </Card>
        </Box>
        
        <Box sx={{
          display: 'flex', 
          flexDirection:'row',
          gap:'20px',
          width: '100%',
        }}>
          <Box sx={{
            display: 'flex', 
            flexDirection:'row',
            flex:'1'
          }}>
            {/* Marks */}
            <Card 
              elevation={0} 
              sx={{ 
                p: 2,
                // minWidth:'50%',
                border: '1px solid #ddd',
                borderRadius: '20px',
                height: '100%',
                width:'100%'
            }}>
            <Typography variant="body_h1" sx={{ fontSize: '24px' }}>Mark</Typography>
            {feedbackVisible ? (
              <LinearProgressWithLabel value={progress} />
            ) : (
              <Typography variant="body2" sx={{ mt: 2, fontSize: '18px' }}>
                Mark not released
              </Typography>
            )}
      
              <Box sx={{
                mt:'10px',
                display:'flex',
                flexDirection:'row',
                justifyContent:'space-between'
              }}>
                <SubmitButton
                  disabled={!feedbackVisible}
                  variant="contained"
                  color="primary"
                  label="View Marking"
                  sx={{
                    margin:'10px 0px'
                  }}
                  onClick={() => {
                    navigate(`/student/course/${courseID}/${assignmentID}/marks`, {
                    });
                  }}
                />
              </Box>
            </Card>
          </Box>
          {/* Feedback */}
          <Box sx={{
            display: 'flex', 
            flexDirection:'row',
            flex:'1',
          }}>
            <Card 
              elevation={0} 
              sx={{ 
                p: 2,
                // minWidth:'50%',
                border: '1px solid #ddd',
                borderRadius: '20px',
                height: '100%',
                width:'100%',
                overflow:'auto',
                display:'flex',
                flexDirection:'column',
                gap:'10px'
            }}>
              <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
                Feedback
              </Typography>
              {feedback && feedbackVisible ? (
                <Box sx={{ p: '10px', height: '100%' }}>
                  {feedback}
                </Box>
              ) : (
                <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Card elevation={0} sx={{
                      width: '100%',
                      height: '100%',
                      backgroundColor: '#fafafa',
                      border: '1px dashed',
                      borderColor: '#ddd',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      borderWidth: '2px',
                      borderRadius: '20px',
                      overflow: 'hidden',
                  }}>
                    <Box sx={{ textAlign: 'center' }}>
                        <HourglassTopOutlinedIcon sx={{ color: '#e8e8e8', width: '100px', height: '100px' }} />
                        <Typography variant="body2" sx={{ textAlign: 'center', color: '#cbcbcb', padding: '20px' }}>
                            Feedback will be available once grading is completed.
                        </Typography>
                    </Box>
                  </Card>
                </Box>
              )}
            </Card>
          </Box>

        </Box>
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '10px' }}>
          <SubmitButton
              variant="contained"
              color="primary"
              label="Back"
              onClick={() => navigate(-1)}
              sx={{ padding:'10px' }}
          />
        </div>
        
      </>
      ) : (
        <Typography>No assignment data available</Typography>
      )}

        {/* Popup (Modal) */}
        <Popup
          open={isPopupOpen}
          handleClose={closePopup}
          onSuccess={() => setSubmissionSuccess(true)}
          title={`Upload file for ${assignmentInfo.assignment_name}`}
          assignmentID={assignmentInfo?.assignment_id}
          assignmentName={assignmentInfo?.assignment_name}
          studentZID={user?.zid}
        />

      {/* Snackbar for Error Messages */}
      <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error">
          {errorMessage}
        </Alert>
      </Snackbar>

    </Box>
  );
};

export default SubmissionPage;