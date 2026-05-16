import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material';
import { Card, CardContent, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { FormControl, InputLabel, Select, MenuItem } from '@mui/material';
import axios from 'axios';
import { useUser } from '../../UserContext';
import SubmitButton from '../../auth/components/SubmitButton';



const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  height: '85%',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  }
});

const Courses = () => {
  const navigate = useNavigate();
  const [selectedTerm, setSelectedTerm] = useState('');
  const [currentTerms, setCurrentTerms] = useState([]);
  const [terms, setTerms] = useState([]);
  const [courseAdminsCourses, setCourseAdminsCourses] = useState([])
  const [Classes, setClasses] = useState([])
  const [Assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useUser();



  // Handle term change
  const handleTermChange = (event) => {
    setSelectedTerm(event.target.value);
  };

  // Extract unique terms from the courses array
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Make both requests concurrently
        const [currentTermsResponse, courses, ClassesResponse, currentTermAssResponse] = await Promise.all([
            axios.get('http://localhost:8000/admin/terms/current'),
            axios.get(`http://localhost:8000/courseadmin/courses_by_course_admin?courseAdminZid=${user.zid}`),
            axios.get(`http://localhost:8000/courseadmin/classes`, {params: {courseAdminZID: user.zid}}),
            axios.get(`http://localhost:8000/courseadmin/all_assignments`, {params: {courseAdminZID: user.zid}})
        ]);
        
        console.log(currentTermsResponse.data)
        console.log(courses.data)
        console.log(ClassesResponse.data)
        console.log(currentTermAssResponse.data)

        const curTermsList = currentTermsResponse.data.map((curTerm) => curTerm[1]);
        setCurrentTerms(curTermsList);
        setCourseAdminsCourses(courses.data);
        setClasses(ClassesResponse.data);
        setAssignments(currentTermAssResponse.data);
        const termsList = ['All Terms', ...new Set(courses.data.map((course) => course[3]))].sort((a, b) => b.localeCompare(a));
        setTerms(termsList);
        console.log(curTermsList)
        console.log(termsList)
        for (const currentTerm of curTermsList) {
          if (termsList.includes(currentTerm)) {
            setSelectedTerm(currentTerm);
            break;
          } else {
            setSelectedTerm('All Terms');
          }
        }

        setLoading(false);

      } catch (err) {
        console.error("Error fetching courses:", err);
        setError("Failed to load courses");
        setLoading(false);
      }
    };
    fetchData();
  }, [user.zid]);

  // Filter courses, classes, and assignments by selected term
  const filteredCourses = selectedTerm !== 'All Terms'
    ? courseAdminsCourses.filter((course) => course[3] === selectedTerm)
    : courseAdminsCourses;

  const filteredClasses = selectedTerm !== 'All Terms'
    ? Classes.filter((classData) => classData.TermName === selectedTerm)
    : Classes;

  const filteredAssignments = selectedTerm !== 'All Terms'
    ? Assignments.filter((assignment) => assignment.TermName === selectedTerm)
    : Assignments;

  return (
    <Body>
    {/* Header Section with Title and Term Selector */}
    <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '20px',
          padding: '0 20px',
        }}
      >
        <Typography variant="h4" sx={{ fontWeight: 'bold', color: '#5C5C5C' }}>
          Course Admin Dashboard
        </Typography>

        {/* Term Selector */}
        <FormControl sx={{ minWidth: '200px' }}>
          <InputLabel id="term-select-label">Select Term</InputLabel>
          <Select
            labelId="term-select-label"
            id="term-select"
            value={selectedTerm}
            label="Select Term"
            sx={{ borderRadius: '20px' }}
            onChange={handleTermChange}
          >
            {terms.map((term, index) => (
              <MenuItem key={index} value={term}>
                {term}
              </MenuItem>
            ))}
          </Select>
        </FormControl>
      </Box>

      {/* Grid Layout */}
      <Grid container spacing={3} sx={{ flex: 1, padding: '20px', height: '100%' }}>
        {/* Full Width Box for My Courses */}
        <Grid item xs={12} sx={{ height: '50%' }}>
          <Box
            sx={{
              padding: '20px',
              borderRadius: '10px',
              border: '1px solid #ccc',
              height: '100%',
              display: 'flex',
              flexDirection: 'column',
              overflowY: 'auto', // Allow scrolling
              '&::-webkit-scrollbar': { display: 'none' },
            }}
          >
            <Typography variant="h5" sx={{ marginBottom: '10px', fontWeight: 'bold'}}>
              Courses
            </Typography>
            <Grid container spacing={4} justifyContent="flex-start" >
              {filteredCourses.map((course, index) => (
                <Grid name="card-grid" item xs={12} sm={6} md={4} key={course.courseId}>
                  <Card
                    sx={{
                      flex: 1,
                      flexWrap: 'wrap', // Wrap the cards
                      justifyContent: 'space-between',
                      border: '1px solid #ccc',
                      borderRadius: '10px',
                      cursor: 'pointer',
                    }}
                    onClick={() => {
                      navigate(`/courseadmin/course/${course[3]}/${course[1]}`, {
                        state: { course },
                      });
                    }}
                  >
                    <CardContent>
                      <Typography variant="h6" component="div" gutterBottom>
                        {course[2]} {/* Course Code */}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {course[1]} {/* Course Name */}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {course[3]} {/* Term */}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              ))}
            </Grid>
          </Box>
        </Grid>

        {/* Bottom Row: Current Classes and Upcoming Assignments */}
        <Grid container item xs={12} spacing={2} sx={{ height: '50%', marginTop: '20px' }}>
          <Grid item xs={12} md={6} sx={{ height: '100%' }}>
            {/* Current Classes */}
            <Card
              sx={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '10px',
                border: '1px solid #ccc',
                overflowY: 'auto',
                height: '100%',
                padding: '10px',
                '&::-webkit-scrollbar': { display: 'none' },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
              }}
            >
              <Typography variant="h5" sx={{ marginBottom: '10px', fontWeight: 'bold' }}>
                Classes
              </Typography>
              {filteredClasses.length > 0 ? (
                filteredClasses.map((classData, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      border: '1px solid #ccc',
                      borderRadius: '10px',
                      marginBottom: '5px',
                      padding: '10px',
                      gap: '10px',
                    }}
                  >
                    <Box>
                      <Typography variant="body1">
                        {classData.ClassName} - {classData.CourseNumber}
                      </Typography>
                      <Typography variant="body1" color="text.secondary">
                        Tutor: {classData.TutorName}
                      </Typography>
                    </Box>
                    <SubmitButton
                      variant="contained"
                      label="Edit Class"
                      onClick={() =>
                        navigate(`/courseadmin/course/${classData.CourseID}/class/${classData.ClassID}`)
                      }
                      sx={{ fontSize: '12px', marginBottom: '5px', marginTop: '5px' }}
                    />
                  </Box>
                ))
              ) : (
                <Typography variant="body2">No classes found for the current term.</Typography>
              )}
            </Card>
          </Grid>

          <Grid item xs={12} md={6} sx={{ height: '100%' }}>
            {/* Upcoming Assignments */}
            <Card
              sx={{
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '10px',
                border: '1px solid #ccc',
                overflowY: 'auto',
                height: '100%',
                padding: '10px',
                '&::-webkit-scrollbar': { display: 'none' },
                msOverflowStyle: 'none',
                scrollbarWidth: 'none',
              }}
            >
              <Typography variant="h5" sx={{ marginBottom: '10px', fontWeight: 'bold' }}>
                Assignments
              </Typography>
              {filteredAssignments.length > 0 ? (
                filteredAssignments.map((assignment, index) => (
                  <Box
                    key={index}
                    sx={{
                      display: 'flex',
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      border: '1px solid #ccc',
                      borderRadius: '10px',
                      marginBottom: '5px',
                      padding: '10px',
                      gap: '10px',
                    }}
                  >
                    <Box>
                      <Typography variant="body1">
                        {assignment.AssignmentName} - Due: {new Date(assignment.AssignmentEnd).toLocaleDateString()}
                      </Typography>
                      <Typography variant="body1" color="text.secondary">
                        {assignment.CourseNumber} ({assignment.CourseName})
                      </Typography>
                    </Box>
                    <SubmitButton
                      variant="contained"
                      label="View Submissions"
                      onClick={ () => {
                        navigate(`/courseadmin/course/${assignment.TermName}/${assignment.CourseID}/submissions/assignment/${assignment.AssignmentID}`, {
                          state: { assignmentName: assignment.AssignmentName, 
                            assignmentID: assignment.AssignmentID, 
                            assVisible: assignment.isVisible, 
                            canSubmit: assignment.CanSubmit,
                            feedbackVisible: assignment.FeedbackVisible
                          }
                        })
                      }}
                      sx={{ fontSize: '12px', marginBottom: '5px', marginTop: '5px' }}
                    />
                  </Box>
                ))
              ) : (
                <Typography variant="body2">No upcoming assignments.</Typography>
              )}
            </Card>
          </Grid>
        </Grid>
      </Grid>
  </Body>

  );
};

export default Courses;