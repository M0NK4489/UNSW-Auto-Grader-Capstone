import { useState, useEffect} from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled, Paper, Grid } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import CreateAssignment from './CreateAssignment'
import SubmitButton from '../../auth/components/SubmitButton';
import axios from 'axios';
import EditAssignment from './EditAssignment';
import AddClassButton from '../../site-admin/components/AddClassButton';
import EditClassButton from '../../site-admin/components/EditClassButton';
import RemoveClassButton from '../../site-admin/components/RemoveUserButton';
import DeleteAssignmentButton from '../components/DeleteAssignmentButton';

const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  // justifyContent: 'space-between ',
  // alignItems: 'center',
  padding: '20px',
  width: '100%',
  // marginBottom: '75px',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  }
});

const Course = (props) => {
  const { state } = useLocation();
  const courseCode = state.course[2] || state?.course.CourseNumber;
  const courseTitle = state.course[1] || state?.course.CourseName;
  const courseID = state.course[0] || state?.course.CourseID;
  const description = state.course.description;
  const term = state.course[3] || state?.termObj.TermName || "Unknown Term";
  const navigate = useNavigate();
  const [assignments, setAssignments] = useState([])
  const [assCount, setAssCount] = useState(0)
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [classes, setClasses] = useState([]);


  useEffect(() => {
    const fetchData = async () => {
      try {
        const [courseAssignments, count] = await Promise.all([
          axios.get(`http://localhost:8000/courseadmin/assignments?courseID=${courseID}`),
          axios.get('http://localhost:8000/courseadmin/assignments/count')
        ]) 
        console.log(courseAssignments.data);
        console.log(count.data)

        const sortedAssignments = courseAssignments.data.sort(
          (a, b) => new Date(a.AssignmentStart) - new Date(b.AssignmentStart)
        );
  

        setAssignments(sortedAssignments);
        setAssCount(count.data)

        const classesResponse = await axios.get(`http://localhost:8000/admin/course/${courseID}/classes`);
        setClasses(classesResponse.data);

        setLoading(false);
      } catch (err) {
        console.error("Error fetching assignments:", err);
        setError("Failed to load assignments");
        setLoading(false);
      }
    };
    fetchData();
  }, [courseID, refresh]);

  const handleRemoveClass = async (classId) => {
    try {
      await axios.delete(`http://localhost:8000/admin/course/class/${classId}`);
      setRefresh((prev) => !prev);
    } catch (error) {
      console.error('Failed to remove class:', error);
    }
  };

  const handleEditClass = (classId) => {
    navigate(`/courseadmin/course/${courseID}/class/${classId}`);
  };


  return (
    <Body>
      {/* Course Heading */}
      <div style={{ marginBottom: '20px', textAlign: 'center' }}>
        <Typography
          variant="h4"
          sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
        >
          {courseCode} ({term})
        </Typography>
        <Typography variant="h6" style={{textAlign: 'center' }}>
          {courseTitle}
        </Typography>
      </div>
      <Box sx={{display: 'flex', flexDirection: 'row', justifyContent: 'space-between'}}>

      {/* Assignments Box */}
      <Box 
        sx={{
          border: '1px solid #ccc',
          borderRadius: '10px',
          overflowY: 'auto',
          padding: '20px',
          width: '45%',
          height: '50vh',
          margin: '15px auto',
          backgroundColor: 'white',
          display: 'flex', 
          flexDirection: 'column', 
          '&::-webkit-scrollbar': {
            width: '8px', // Adjust scrollbar width
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#f1f1f1', // Track color
            borderRadius: '10px',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#888', // Thumb color
            borderRadius: '10px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#555', // Thumb color on hover
          },
        }}>
      {/* Assignment Section Header */}
      <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#333',  }}>
          Assignments
      </Typography>
      <Box sx={{display: 'flex', flexDirection: 'row', justifyContent: 'flex-end'}}>
      <Box>
      <CreateAssignment assCount={assCount} courseID={courseID} />
      </Box>
      </Box>
      
      
        {assignments.length === 0 ? (
        <Typography sx={{ textAlign: 'center', color: '#888' }}>
          No assignments created
        </Typography>
        ) : (
        assignments.map((assignment, index) => (
          <Box
            key={index}
            sx={{
              padding: '15px',
              marginBottom: '10px',
              borderRadius: '8px',
              border: '1px solid #ddd',
              backgroundColor: '#f9f9f9', // Slightly different background for the boxes
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' // Adding a shadow for depth
            }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap' }}>
              {/* Assignment details */}
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#333' }}>
                  {assignment.AssignmentName} {/* Assignment name */}
                </Typography>
                <Typography variant="body1" sx={{ color: '#666', marginTop: '5px' }}>
                  Weighting: {assignment.Weighting}%
                </Typography>
                <Typography variant="body1" sx={{ color: '#666' }}>
                  Start Date: {assignment.AssignmentStart.replace('T', ' ')}
                </Typography>
                <Typography variant="body1" sx={{ color: '#666' }}>
                  Due Date: {assignment.AssignmentEnd.replace('T', ' ')}
                </Typography>
              </Box>

              {/* Buttons for Edit, View Submissions, and Tests */}
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWarp: 'wrap' }}>
              <DeleteAssignmentButton assignmentID={assignment.AssignmentID} setRefresh={setRefresh}/> 
              <EditAssignment 
                assignmentID={assignment.AssignmentID}
                assignmentName={assignment.AssignmentName} 
                weighting={assignment.Weighting} 
                assignmentStart={assignment.AssignmentStart} 
                assignmentEnd={assignment.AssignmentEnd} 
                courseID={courseID} 
                submissionCloseDate={assignment.SubmissionCloseDate}
                marksAvailable={assignment.MarksAvailable}
                penalty={assignment.Penalty}
                isAutoMarked={assignment.IsAutoMarked}
                setRefresh={setRefresh}
              />
                <SubmitButton
                  sx={{margin: '10px 0 0 10px'}}
                  label='Submissions'
                  onClick={ () => {
                    navigate(`/courseadmin/course/${term}/${courseID}/submissions/assignment/${assignment.AssignmentID}`, {
                      state: { assignmentName: assignment.AssignmentName, 
                        assignmentID: assignment.AssignmentID, 
                        assVisible: assignment.isVisible, 
                        canSubmit: assignment.CanSubmit,
                        feedbackVisible: assignment.FeedbackVisible }
                    })
                  }}
                >
                  View Submissions
                </SubmitButton>
                <SubmitButton 
                  sx={{margin: '10px 0 0 10px'}}
                  label='Tests' 
                  onClick={ () => {
                    navigate(`/courseadmin/course/${term}/${courseID}/assignment/${assignment.AssignmentID}/testcases`, {
                      state: { assignmentName: assignment.AssignmentName, assignmentID: assignment.AssignmentID }
                    })
                  }}
                >
                  Tests
                </SubmitButton>
              </Box>
            </Box>
          </Box>
        ))
      )}
    </Box>
    <Box 
        sx={{
          border: '1px solid #ccc',
          borderRadius: '10px',
          overflowY: 'auto',
          padding: '20px',
          width: '45%',
          height: '50vh', 
          margin: '15px auto',
          backgroundColor: 'white',
          display: 'flex', 
          flexDirection: 'column', 
          '&::-webkit-scrollbar': {
            width: '8px', // Adjust scrollbar width
          },
          '&::-webkit-scrollbar-track': {
            backgroundColor: '#f1f1f1', // Track color
            borderRadius: '10px',
          },
          '&::-webkit-scrollbar-thumb': {
            backgroundColor: '#888', // Thumb color
            borderRadius: '10px',
          },
          '&::-webkit-scrollbar-thumb:hover': {
            backgroundColor: '#555', // Thumb color on hover
          },
        }}>
                {/* Classes Section Header */}
      <Typography variant="h5" sx={{ fontWeight: 'bold', color: '#333'}}>
          Classes
      </Typography>
      {/* Classes */}
      <Paper variant="outlined" sx={{ p: 2, marginTop: '15px', }}>
        {classes && classes.length > 0 ? (
          classes.map((classItem) => (
            <Grid
              key={classItem.ClassID}
              container
              justifyContent="space-between"
              alignItems="center"
              sx={{ p: 1, bgcolor: '#f9f9f9', mb: 1, borderRadius: 1 }}
            >
              <Typography>
                {classItem.ClassName}
              </Typography>
              <Box>
                <EditClassButton onClick={() => handleEditClass(classItem.ClassID)} />
                <RemoveClassButton onClick={() => handleRemoveClass(classItem.ClassID)} />
              </Box>
            </Grid>
          ))
        ) : (
          <Typography>No Classes Assigned</Typography>
        )}
        <AddClassButton courseId={courseID} setRefresh={setRefresh} />
      </Paper>

      </Box>


      </Box>
      
    
      {/* Back */}
      <SubmitButton 
        label="Back" 
        onClick={ () => {
          navigate(-1)
        }}
        sx = {{width: '5%'}}
      />
    </Body>
  );
}

export default Course;