import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, styled, Button } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import SubmitButton from '../../auth/components/SubmitButton';
import axios from 'axios';
import { useUser } from '../../UserContext';

const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '20px',
  width: '95%',
  marginBottom: '75px',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  }
});

const StudentAssignments = (props) => {
  const { state } = useLocation();
  const title = state.course.courseName;  // Course Name
  const courseID = state.course.courseId;  // Course ID
  const description = state.course.description;  // Course Description
  const term = state.course.termName;  // Term
  const courseCode = state.course.courseNumber;
  const navigate = useNavigate();
  const { user } = useUser();

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const courseAssignments = await axios.get(`http://localhost:8000/student/course/assignments`, {
            params: {
                courseID: courseID,
                studentZID: user.zid
            }
        });
        console.log(courseAssignments.data); //for each assignment[1], find submission w/ 746 server.py

        const assignmentsData = []
        for (const assignment of courseAssignments.data) {
          const res1 = await axios.get(`http://localhost:8000/studentid_from_zid/${user.zid}`);
          const studentID = res1.data.studentId;
          const submission = await axios.get(`http://localhost:8000/courseadmin/assignment/${assignment[0]}/student/${studentID}/submission`);
          const res2 = await axios.get(`http://localhost:8000/student/assignments/${assignment[0]}/feedback_visible`);
          console.log(res2.data)
          const isMarkVisible = res2.data;
          console.log(submission.data)
          const assignmentData = {
            id: assignment[0],
            name: assignment[1],
            status: submission.data.Status,
            weighting: assignment[4],
            dueDate: assignment[6],
            marks: assignment[8],
            mark: submission.data.Marks,
            markVisible: isMarkVisible,
          };
          assignmentsData.push(assignmentData);
        }
        console.log('assignmentsData', assignmentsData)
        setAssignments(assignmentsData);
        setLoading(false);
      } catch (err) {
        console.error("Error fetching assignments:", err);
        setError("Failed to load assignments");
        setLoading(false);
      }
    };
    fetchData();
  }, [courseID, user.zid]);

  return (
    <Body>
      {/* Page Heading */}
      <Typography
        variant="h4"
        sx={{ margin: '20px 0px px 0', fontWeight: 'bold', color: '#5C5C5C', textAlign: 'center' }}
      >
        {courseCode} - {title} ({term}) Assignments
      </Typography>
      <Typography variant="h6">
        {description}
      </Typography>

      {/* Assignment Table */}
			<TableContainer component={Paper} sx={{ boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)' }}>
				<Table sx={{ minWidth: 650 }} aria-label="assignment table">
					<TableHead>
							<TableRow sx={{ backgroundColor: '#f5f5f5' }}>
									<TableCell><Typography variant="h6">Assignment Name</Typography></TableCell>
                  <TableCell align="left"><Typography variant="h6">Status</Typography></TableCell>
									<TableCell align="left"><Typography variant="h6">Weighting</Typography></TableCell>
									<TableCell align="left"><Typography variant="h6">Mark</Typography></TableCell>
									<TableCell align="right"><Typography variant="h6"> </Typography></TableCell>
							</TableRow>
					</TableHead>
						<TableBody>
            {loading ? (
              <Typography sx={{ textAlign: 'center', color: '#888' }}>
                Loading assignments...
              </Typography>
            ) : assignments.length === 0 ? (
              <Typography sx={{ textAlign: 'center', color: '#888' }}>
                No assignments available
              </Typography>
            ) : (
              assignments
                .slice()
                .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
                .map((assignment, index) => (
								<TableRow key={index}>
									<TableCell component="th" scope="row">
										<Typography variant="body1">{assignment.name}</Typography>
									</TableCell>
                  <TableCell component="th" scope="row">
										<Typography variant="body1">
                    <span
                        style={{
                          color: assignment.status === 'submitted' ? '#4CAF50' // Green
                            : assignment.status === 'no submission' ? 'red' // Red
                            : assignment.status === 'marking' ? '#FF9800' // Orange
                            : assignment.status === 'feedback' ? '#03A9F4' // Blue
                            : '#666', // Default gray
                        }}
                      >
                        {assignment.status}
                      </span>
                    </Typography>
									</TableCell>
									<TableCell align="left">
										<Typography variant="body1">{assignment.weighting}%</Typography>
									</TableCell>
									<TableCell align="left">
                  <Typography variant="body1">
                    {assignment.mark !== null
                      ? assignment.markVisible
                        ? `${assignment.mark}/${assignment.marks}`
                        : `?/${assignment.marks}`
                      : `/${assignment.marks}`}
                  </Typography>
									</TableCell>
									<TableCell align="center">
                    <Button 
                      variant="contained" 
                      onClick={() => 
                        navigate(`/student/course/${courseID}/${assignment.id}/submit`)} 
                      sx={{marginLeft: '5px', textTransform: 'none', padding: '3px 10px', }}
                    >
                      View
                    </Button>
									</TableCell>
								</TableRow>
              ))
            )}
					</TableBody>
				</Table>
			</TableContainer>

      {/* Back Button */}
      <SubmitButton 
        label="Back" 
        onClick={() => navigate(`/student/dashboard`)}
      />
    </Body>
  );
}

export default StudentAssignments;
