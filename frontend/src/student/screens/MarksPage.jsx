// dummy page
import React from 'react';
import Typography from '@mui/material/Typography';
import { useParams } from 'react-router-dom';
import axios from 'axios';
import { useUser } from '../../UserContext';
import { useState, useEffect } from 'react';
import { Box, Card, Snackbar, Alert} from '@mui/material';

import SubmitButton from '../../auth/components/SubmitButton';
import { useNavigate, useLocation } from 'react-router-dom';

import { useNotification } from '../../NotificationContext';
// import AspectRatio from '@mui/joy/AspectRatio';
import ComputerIcon from '@mui/icons-material/Computer';
import WallpaperIcon from '@mui/icons-material/Wallpaper';
import ClassIcon from '@mui/icons-material/Class';
import HourglassTopOutlinedIcon from '@mui/icons-material/HourglassTopOutlined';

const MarksPage = () => {
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { user } = useUser()
  const navigate = useNavigate();
  const { courseID, assignmentID } = useParams();
  const [assignmentInfo, setAssignmentInfo] = useState(null);
  const [submissionInfo, setSubmissionInfo] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [grade, setGrade] = useState(0);
  const { showNotification } = useNotification();
  const [feedbackVisible, setFeedbackVisible] = useState(false)
  const [totalTests, setTotalTests] = useState('0')
  const [passedTests, setPassedTests] = useState('0')
  const [loading, setLoading] = useState(true);


  const fetchAssignment = async () => {
    setLoading(true);
    try {
      const response = await axios.get('http://localhost:8000/student/get_assignment', {
        params: {
          courseID: courseID,
          assignment_id: assignmentID,
          zid: user.zid,
        },
      });
      setAssignmentInfo(response.data);
    } catch (err) {
      console.error('Error fetching Assignment:', err);
    }
    setLoading(false);
  };

  const fetchSubmission = async () => {
    if (!assignmentInfo?.assignment_name || !assignmentID) return; 

    try {
      const response = await axios.get(`http://localhost:8000/courseadmin/assignment/${assignmentID}/student/${user.id}/submission`, {
      });
      setSubmissionInfo(response.data);
      console.log(`submission info: `,response.data)
    } catch (err) {
      console.error('Error fetching Submission:', err);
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
      setGrade(grade)
    } catch (err) {
      console.error("Error fetching marks:", err);
      setErrorMessage('Failed to fetch marks');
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
      const feedbackVisible = await axios.get(`http://localhost:8000/student/assignments/${assignmentID}/feedback_visible`);
      setFeedbackVisible(feedbackVisible.data)
      
      console.log(`feedback Visible? : `,feedbackVisible.data)
      console.log(`feedback: `,feedbackResponse.data)
      console.log(`user id: `,user.id)
      console.log(`user zid: `,user.zid)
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

  // Fetch Autotest Results and Final Mark
  const fetchAutotestResults = async () => {
    if (!assignmentInfo?.assignment_name || !assignmentID) return; 
    // const studentZID = user.zid
    try {
      const response = await axios.get('http://localhost:8000/student/get_autotest_result', {
        params: {
          assignmentName: assignmentInfo.assignment_name,
          assignmentID,
          studentZID: user.zid
        },
      });

      console.log(`autotest result: `, response.data);

      if (response.data.length > 0) {
        const submission = response.data[0]; // Assuming only one submission is relevant
        
        const testcases = submission.testcases || [];
        const totalTests = testcases.length;
        const passedTests = submission.final_mark;
        
        setTotalTests(totalTests);
        setPassedTests(passedTests);
      }
    } catch (error) {
      console.error('Failed to fetch autotest results:', error);
      setErrorMessage('Failed to fetch autotest results');
      setOpenSnackbar(true);
    }
  };


  const handleCloseSnackbar = () => {
    setOpenSnackbar(false)
  }

  const handleBack = () => {
    navigate(-1);
  }
  
  useEffect(() => {
    fetchAssignment();
  }, []);

  useEffect(() => {
    if (!loading) {
      fetchMarks();
      fetchFeedback();
      fetchAutotestResults();
      fetchSubmission();
    }
  }, [loading]);

  return (
    // Container
    <Box sx={{
      display:'flex', 
      flexDirection: 'column',
      gap:'20px',
      mr:'20px'
    }}>

      {assignmentInfo ? (
        <>
        <Box sx={{
          display:'flex',
          flexDirection:'column',
          // mb:'20px',
        }}>
          <Typography variant="body_h1">{assignmentInfo?.CourseNumber}</Typography>
          <Typography variant="body_h1" sx={{
            fontSize:'22px',
            color:'#c6c6c6'
          }}>{assignmentInfo?.CourseName}</Typography>
        </Box>

        <Box sx={{
          // mb:'20px'
        }}>
          <Typography variant="body2" sx={{
            fontSize:'20px',
          }}>Assignment: {assignmentInfo?.assignment_name}</Typography>
        </Box>
        </>
      ) : (
        <Typography>No assignment data available</Typography>
      )}
        
        
      {/* Final Marks */}
      <Card 
        elevation={0} 
        sx={{ 
          p: 2,
          // minWidth:'50%',
          border: '1px solid #ddd',
          borderRadius: '20px',
          height: '100%',
          width:'100%',
          overflow:'auto'
      }}>
        <Box sx={{
          display:'flex',
          justifyContent:'space-between'
        }}>
          <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
            Final Mark
          </Typography>
          <Box sx={{
            display:'flex',
            gap:'10px',
            alignItems:'center'
          }}>
            {grade ? (
              <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#7ed24c' }}>
                {grade} 
              </Typography>
            ) : (
              <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
                -
              </Typography>
            )}
            <Typography variant="body_h1" sx={{ fontSize: '18px' }}>
               / {assignmentInfo?.MarksAvailable}
            </Typography>
          </Box>
        </Box>
      </Card>

      {/* Marking Rubric */}
      <Card 
        elevation={0} 
        sx={{ 
          p: 2,
          // minWidth:'50%',
          border: '1px solid #ddd',
          borderRadius: '20px',
          height: '100%',
          width:'100%',
          overflow:'auto'
      }}>
        <Typography variant="body_h1" sx={{ fontSize: '24px' }}>
          Marking Rubric
        </Typography>
        <Box sx={{
          mt:'10px',
          display:'flex',
          gap:'10px'
        }}> 
          {/* Autotest  */}
           <Card 
              elevation={0} 
              sx={{ 
                p: 2,
                // minWidth:'50%',
                // border: '1px solid #ddd',
                backgroundColor:'#fff6c1',
                borderRadius: '20px',
                width: '100%',
                maxWidth: '300px',       // Set a maximum width
                aspectRatio: '1 / 1',    // Maintain a 1:1 aspect ratio
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease',
                '&:hover': {
                  backgroundColor: '#e1d5a0',
                },
              }}
              onClick={() => {
                navigate(`/student/course/${courseID}/${assignmentID}/autotests`, {
                });
              }}
            >
              <Box sx={{ width:'100%', height:'100%', textAlign: 'left', mb: '10px', display:'flex', justifyContent:'space-between', flexDirection:'column' }}>
                <ComputerIcon sx={{ height: '70%', width: '70%', color: '#b69c00' }} />
                <Box sx={{display:'flex', justifyContent:'space-between'}}>
                  <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#b69c00' }}>
                    Autotests
                  </Typography>
                  <Box>
                    {grade ? (
                      <Box sx={{
                        display:'flex',
                        gap:'10px',
                        alignItems:'center'
                      }}>
                        <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#b69c00' }}>
                          {passedTests} 
                        </Typography>
                        <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#b69c00' }}>
                          / {totalTests} 
                        </Typography>
                      </Box>
                    ) : (
                      <Box sx={{
                        display:'flex',
                        gap:'10px',
                        alignItems:'center'
                      }}>
                        <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#b69c00' }}>
                          -
                        </Typography>
                        <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#b69c00' }}>
                          / -
                        </Typography>
                      </Box>
                    )}
                  </Box>
                </Box>
              </Box>
            </Card>
            {/* Style */}
            {/* <Card 
              elevation={0} 
              sx={{ 
                p: 2,
                // minWidth:'50%',
                // border: '1px solid #ddd',
                backgroundColor: '#ffdeb1',
                borderRadius: '20px',
                width: '100%',
                maxWidth: '300px',       // Set a maximum width
                aspectRatio: '1 / 1',    // Maintain a 1:1 aspect ratio
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease',
                '&:hover': {
                  backgroundColor: '#e6caa6',
                },
            }}>
              <Box sx={{ width:'100%', height:'100%', textAlign: 'left', mb: '10px', display:'flex', justifyContent:'space-between', flexDirection:'column' }}>
                <WallpaperIcon sx={{ height: '70%', width: '70%', color: '#db8000' }} />
                <Box sx={{display:'flex', justifyContent:'space-between'}}>
                  <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#db8004' }}>
                    Style
                  </Typography>
                  <Box>
                    <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#db8004' }}>
                      0/2
                    </Typography>
                  </Box>
                </Box>
              </Box>
           
            </Card> */}
            {/* Penalties */}
            <Card 
              elevation={0} 
              sx={{ 
                p: 2,
                // minWidth:'50%',
                // border: '1px solid #ddd',
                backgroundColor:'#ffc7b6',
                borderRadius: '20px',
                width: '100%',
                maxWidth: '300px',       // Set a maximum width
                aspectRatio: '1 / 1',    // Maintain a 1:1 aspect ratio
                overflow: 'hidden',
                cursor: 'pointer',
                transition: 'background-color 0.3s ease',
                '&:hover': {
                  backgroundColor: '#e4bbad',
                },
            }}>
              <Box sx={{ width:'100%', height:'100%', textAlign: 'left', mb: '10px', display:'flex', justifyContent:'space-between', flexDirection:'column' }}>
                <ClassIcon sx={{ height: '70%', width: '70%', color: '#972b00' }} />
                <Box sx={{display:'flex', justifyContent:'space-between'}}>
                  <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#962b00' }}>
                    Penalties
                  </Typography>
                  <Box>
                    <Typography variant="body_h1" sx={{ fontSize: '24px', color:'#962b00' }}>
                      {submissionInfo?.LatePenalty}
                    </Typography>
                  </Box>
                </Box>
              </Box>
              
            </Card>
        </Box>
      </Card>

      {/* Comments */}
      <Card 
        elevation={0} 
        sx={{ 
          p: 2,
          border: '1px solid #ddd',
          borderRadius: '20px',
          height: '100%',
          width: '100%',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <Typography variant="body_h1" sx={{ fontSize: '24px', mb: 2 }}>
          Comments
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

      <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '10px' }}>
        <SubmitButton
            variant="contained"
            color="primary"
            label="Back"
            sx={{
              padding:'10px'
            }}
            onClick={handleBack}
        />
      </div>

      {/* Snackbar for Error Messages */}
      <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error">
          {errorMessage}
        </Alert>
      </Snackbar>

    </Box>
  );
};

export default MarksPage;