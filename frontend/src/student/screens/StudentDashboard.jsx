import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material';
import { Card, CardContent } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import Grid from '@mui/material/Grid2';
import { FormControl, InputLabel, Snackbar, Alert, Select, MenuItem } from '@mui/material';
import axios from 'axios';
import { useUser } from '../../UserContext';
import { useTerm } from '../../TermContext';
import SubmitButton from '../../auth/components/SubmitButton';
import { Gauge, gaugeClasses } from '@mui/x-charts/';
import ClassIcon from '@mui/icons-material/Class';

const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  marginBottom: '75px',
  justifyContent: 'flex-start',
  height: '100vh',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  }
});

const StudentDashboard = () => {
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  // const [terms, setTerms] = useState([]);
  const [courses, setCourses] = useState([]);
  // const [currentTerm, setCurrentTerm] = useState(null);
  // const [selectedTerm, setSelectedTerm] = useState('');
  const [assignmentsByCourse, setAssignmentsByCourse] = useState({});
  const { terms, selectedTerm, setSelectedTerm, currentTerm } = useTerm();
  const {user} = useUser();
  const [submissions, setSubmissions] = useState([]);
  const [progress, setProgress] = useState(null);
  const [submittedCount, setSubmittedCount] = useState(0);
  const [totalAssignmentsCount, setTotalAssignmentsCount] = useState(0);

  const navigate = useNavigate();

  const getGaugeColor = (value) => {
    if (value >= 0 && value <= 20) return '#ff4c4c'; // Red
    if (value > 20 && value <= 40) return '#ff9900'; // Orange
    if (value > 40 && value <= 60) return '#ffdc03'; // Yellow
    if (value > 60 && value <= 80) return '#4c99ff'; // Blue
    if (value > 80 && value <= 100) return '#9ddc14'; // Green
    return '#ccc'; // Default color if out of range
  };
  
  const handleTermChange = (e) => {
    const selectedTermId = Number(e.target.value);
    setSelectedTerm(selectedTermId);
  };
  

  useEffect(() => {
    const submissionProgress = async () => {
      try {

        if (submissions.length === 0) return; // Ensures submissionProgress only runs if submissions has data

        const filteredSubmissions = selectedTerm
        ? submissions.filter((submission) => submission.termId === selectedTerm)
        : submissions; // Show all submissions if no term is selected

        console.log(`submissions for this term:`, filteredSubmissions)

              // Filter submissions to get only those that have a submission date
        const submittedAssignments = filteredSubmissions.filter(
          (submission) => submission.submissionDate !== null
        );

        console.log(`submitted assignments:`, submittedAssignments.length)
      
        // Calculate the total number of assignments across all courses
        const totalAssignments = Object.values(assignmentsByCourse).reduce(
          (total, course) => total + course.assignments.length,
          0
        );

        console.log(`total assignments:`, totalAssignments)
        
        setSubmittedCount(submittedAssignments.length);
        setTotalAssignmentsCount(totalAssignments);
      
        // Calculate the progress as a percentage
        const progress = totalAssignments > 0 
        ? (submittedAssignments.length / totalAssignments) * 100 
        : 0;
        const roundedProgress = Math.round(progress)

        setProgress(roundedProgress)

        // console.log(totalAssignments); // Logs the total number of assignments
      } catch (err) {
        console.error(err);
        setErrorMessage('Failed to fetch submissions, contact course admin / IT desk');
        setOpenSnackbar(true);
      }
    }
      submissionProgress();
  }, [submissions, assignmentsByCourse, selectedTerm]);
  

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false)
  }

  //////////////////////////////Fetch courses///////////////////////////
  useEffect(() => {
    if (!selectedTerm) return; // Do nothing if no term is selected

    const fetchCourses = async () => {
      try {
        const coursesResponse = await axios.get(`http://localhost:8000/student/courses_by_student`, {
          params: { studentZID: user.zid, termId: selectedTerm },
        });
        setCourses(coursesResponse.data);
      } catch (err) {
        console.error('Failed to fetch courses:', err);
      }
    };

    fetchCourses();
  }, [selectedTerm, user.zid]);
  /////////////////////////////Fetch assignments///////////////////////////
  useEffect(() => {
    if (!selectedTerm) return; // Do nothing if selectedTerm is not set
  
    const fetchAssignments = async () => {
      try {
        const assignmentsResponse = await axios.get('http://localhost:8000/student/assignments', {
          params: {
            studentZID: user.zid,
            termId: selectedTerm,
          },
        });
  
        // Set assignments
        setAssignmentsByCourse(assignmentsResponse.data);
        console.log('Assignments by course:', assignmentsResponse.data);
        
      } catch (err) {
        console.error(err);
        setErrorMessage('Failed to fetch assignments, contact course admin / IT desk');
        setOpenSnackbar(true);
      }
    };
    fetchAssignments();
  }, [selectedTerm, user.zid]);

  /////////////////////////////Get submissions ///////////////////////////////////////
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const submissionsResponse = await axios.get('http://localhost:8000/student/submissions', {
          params: {
            studentZID: user.zid
          },
        });

        setSubmissions(submissionsResponse.data);
        console.log(`submission response: ${JSON.stringify(submissionsResponse.data, null, 2)}`);


      } catch (err) {
        console.error(err);
        setErrorMessage('Failed to fetch submissions, contact course admin / IT desk');
        setOpenSnackbar(true);
      };
    }
    fetchSubmissions();
  }, [user.zid])

  //////////////////////////////////// Filter courses by selected term
  const filteredCourses = selectedTerm
    ? courses.filter((course) => course.termId === selectedTerm)
    : courses; // Show all courses if no term is selected


  return (
  <Body>
  {/* Top Section: Term Selector and Cards */}
  {/* This Box below mb adjusts both progression cards mb */}
  <Box sx={{ display: 'flex', flexDirection: 'column', marginBottom: '20px' }}> 
    {/* Term Selector aligned to the right */}
    <Box sx={{display:'flex', flexDirection:'row', justifyContent:'space-between', margin:'0px 10px', alignItems:'center'}}>
    <Box>
      <Typography variant='body_h1'>
        Hi, {user.name}!
      </Typography>
    </Box>
      {terms.length > 0 && (
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '20px' }}>
          <FormControl sx={{ minWidth: 120 }}>
            <InputLabel id="term-select-label">Select Term</InputLabel>
            <Select
              onChange={handleTermChange}
              labelId="term-select-label"
              id="term-select"
              value={selectedTerm}
              label="Select the term"
              size="small"
              sx={{ borderRadius: '10px', fontSize: 'small', fontWeight: 'bold', backgroundColor: 'white' }}
            >
              {terms.map((term) => (
                <MenuItem key={term.termId} value={term.termId} sx={{ fontSize: 'small', fontWeight: 'bold' }}>
                  {term.termName}{' '}
                  {term.termId === currentTerm?.termId && (
                    <Typography variant="caption" color="primary" sx={{ marginLeft: '5px' }}>
                      (Current)
                    </Typography>
                  )}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Box>
      )}
      </Box>

    {/* Cards Section */}
    <Box sx={{ 
      display: 'flex', 
      flexDirection: 'row', 
      justifyContent:'space-between', 
      flex:'1' 
    }}>
      {/* Progression Card */}
      <Card
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          width: { xs: '100%', sm: '50%', md: '50vw' },
          minWidth: '200px',
          padding: '20px',
          margin: '10px',
          borderRadius: '20px',
        }}
      >
        <Typography variant="body_h1" sx={{ fontSize: '24px', mb: '20px' }}>
          Progression
        </Typography>

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            position: 'relative',
            height: '200px', // Set explicit height
            width: '200px',  // Set explicit width
            margin: '0 auto',
          }}
        >
          <Gauge
            value={progress || 0}
            startAngle={-180}
            endAngle={90}
            innerRadius="90%"
            outerRadius="100%"
            cornerRadius="50%"
            sx={(theme) => ({
              [`& .${gaugeClasses.valueText}`]: {
                display: 'none',
              },
              [`& .${gaugeClasses.valueArc}`]: {
                fill: getGaugeColor(progress || 0),
              },
              [`& .${gaugeClasses.referenceArc}`]: {
                fill: theme.palette.text.disabled,
              },
            })}
          />
          <Typography
            variant="body_h1"
            sx={{
              position: 'absolute',
              top: '50%',
              left: '50%',
              transform: 'translate(-50%, -50%)',
              fontSize: '24px',
              pointerEvents: 'none',
            }}
          >
            {`${progress !== null ? progress : 0}%`}
          </Typography>
        </Box>
        <Box sx={{display:'flex', flexDirection:'column'}}>
          <Typography variant="body_h1" sx={{ fontSize: '16px', mt: '10px' }}>
            This week's progress:
          </Typography>
          <Typography variant="body_h2" sx={{ fontSize: '16px', mt: '10px' }}>
            Assignments submitted: {submittedCount} / {totalAssignmentsCount}
          </Typography>
        </Box>
      </Card>

      {/* Upcoming Assessments Card */}
      <Card
        sx={{
          display: 'flex',
          flexDirection: 'column',
          width: { xs: '100%', sm: '55%', md: '50vw' },
          minWidth: '200px',
          padding: '20px',
          margin: '10px',
          borderRadius: '20px',
          overflow: 'auto',
        }}
      >
        <Typography variant="body_h1" sx={{ fontSize: '24px', mb: '20px' }}>
          Upcoming Assessments
        </Typography>
        {Object.keys(assignmentsByCourse).length > 0 ? (
          Object.entries(assignmentsByCourse).map(([courseId, course]) => (
            <Box key={courseId} sx={{ display: 'flex', flexDirection: 'column', marginBottom: '30px' }}>
              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: '15px', mb:'10px' }}>
                <Typography variant="body2">{course.courseNumber}</Typography>
                <Typography variant="body1">{course.courseName}</Typography>
              </Box>

              {course.assignments
                .filter((assignment) => new Date(assignment.assignmentEnd) > new Date())
                .map((assignment) => (
                <Box key={assignment.assignmentId} sx={{
                  display: 'flex',
                  border: '1px solid #ccc',
                  justifyContent: 'space-between',
                  borderRadius: '10px',
                  marginBottom: '5px',
                  padding: '10px',
                  gap: '10px'
                }}>
                  <Typography variant="body1">
                    {assignment.assignmentName} - Due: {new Date(assignment.assignmentEnd).toLocaleDateString()}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: '10px' }}>
                    <SubmitButton
                      onClick={() => navigate(`/student/course/${courseId}/${assignment.assignmentId}/submit`)}
                      variant='contained'
                      label='View'
                      sx={{ margin: '0', padding: '0', fontSize: '12px' }}
                    />
                  </Box>
                </Box>
              ))}
            </Box>
          ))
        ) : (
          <Typography variant="body1">No assignments found for this term.</Typography>
        )}
      </Card>
      </Box>
    </Box>

    {/* My Courses Section */}
     <Card
        sx={{
          borderRadius: '20px',
          padding: '20px',
          margin: '0px 10px',
          display: 'flex',
          flexDirection: 'column',
          maxWidth: '100%',
          border: '1px solid #ccc',
          flexGrow:'1',
          minHeight:'300px',
          overflow:'auto'
        }}
      >
        {/* Title Section */}
        <Box sx={{ mb: '20px', textAlign: 'left' }}>
          <Typography variant="body_h1" sx={{ fontSize: '24px', fontWeight: 'bold' }}>
            My Courses
          </Typography>
        </Box>

        {/* Courses Section */}
        <Grid container spacing={2} justifyContent="center" sx={{ flexGrow: 1 }}>
          {filteredCourses.map((course) => (
            <Grid item xs={12} sm={6} md={4} lg={3} key={course.courseId}>
              <Card
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid #ccc',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  transition: 'background-color 0.3s ease',
                  width: '250px',
                  height:'100%',
                  maxHeight:'300px',
                  '&:hover': {
                    backgroundColor: '#f5f0c0',
                  },
                }}
                onClick={() => {
                  navigate(`/student/course/${course.courseId}/assignments`, {
                    state: { course },
                  });
                }}
              >
                <CardContent
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    height: '100%',
                    justifyContent: 'space-between',
                  }}
                >
                  {/* Icon */}
                  <Box sx={{ textAlign: 'left', mb: '10px' }}>
                    <ClassIcon sx={{ height: '100px', width: '100px', color: '#bbbbbb' }} />
                  </Box>

                  {/* Course Name and Code */}
                  <Box sx={{ flexGrow: 1, textAlign: 'left', mb: '10px' }}>
                    <Typography variant="h6" sx={{ 
                      fontSize: '16px', 
                      fontWeight: 'bold', 
                      mb: '10px',
                      overflow:'hidden',
                      whiteSpace: 'nowrap', 
                      textOverflow: 'ellipsis' 
                    }}>
                      {course.courseName}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px' }}>
                      {course.courseNumber}
                    </Typography>
                  </Box>

                  {/* Term at the bottom */}
                  <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="body2" color="text.secondary" sx={{ fontSize: '14px' }}>
                      {course.termName}
                    </Typography>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Card>


    {/* Snackbar for Error Messages */}
    <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
      <Alert onClose={handleCloseSnackbar} severity="error">
        {errorMessage}
      </Alert>
    </Snackbar>
  </Body>
  );
};

export default StudentDashboard;
