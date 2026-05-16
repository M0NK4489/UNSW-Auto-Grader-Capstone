import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper, Button } from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import SubmitButton from '../../auth/components/SubmitButton';
import axios from 'axios';

const TutorAssignments = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = location;

  // Extract necessary values from state
  const className = state.className; // Class name
  const term = state.term; // Term
  const classID = state.tutorClasses[0];
  const courseCode = state.tutorClasses[2]; // Assuming courseCode is stored here
  const courseID = state.tutorClasses[5]; // Assuming courseID is stored here

  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAssignments = async () => {
      try {
        const response = await axios.get(
          `http://localhost:8000/courseadmin/assignments?courseID=${courseID}`
        );
        setAssignments(response.data);
        setLoading(false);
      } catch (err) {
        setError('Failed to load assignments');
        setLoading(false);
      }
    };
    fetchAssignments();
  }, [courseID]);

  if (loading) return <Typography variant="h6">Loading assignments...</Typography>;
  if (error) return <Typography variant="h6" color="error">{error}</Typography>;

  return (
    <Box
      sx={{
        padding: '20px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        height: '80vh',
      }}
    >
      {/* Header Section */}
      <Box sx={{ marginBottom: '20px' }}>
        <Typography
          variant="h4"
          gutterBottom
          sx={{ fontWeight: 'bold', color: '#5C5C5C', textAlign: 'left' }}
        >
          {courseCode} {/* Course Code as the main title */}
        </Typography>
        <Typography
          variant="h5"
          gutterBottom
          sx={{ fontWeight: 'bold', color: '#7C7C7C', textAlign: 'left' }}
        >
          {className} Assignments
        </Typography>
        <Typography
          variant="h6"
          gutterBottom
          sx={{ fontWeight: 'bold', color: '#7C7C7C', textAlign: 'left' }}
        >
          Term: {term}
        </Typography>
      </Box>

      {/* Assignments Table */}
      <Box
        sx={{
          flex: 1,
          overflowY: 'auto',
          borderRadius: '10px',
          boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
        }}
      >
        <TableContainer component={Paper}>
          <Table sx={{ minWidth: 650 }} aria-label="assignment table">
            <TableHead>
              <TableRow sx={{ backgroundColor: '#f5f5f5' }}>
                <TableCell>
                  <Typography variant="h6">Assignment Name</Typography>
                </TableCell>
                <TableCell align="left">
                  <Typography variant="h6">Weighting</Typography>
                </TableCell>
                <TableCell align="left">
                  <Typography variant="h6">Due Date</Typography>
                </TableCell>
                <TableCell align="center">
                  <Typography variant="h6">Action</Typography>
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {assignments.map((assignment, index) => (
                <TableRow
                  key={index}
                  hover
                  sx={{
                    '&:hover': {
                      backgroundColor: '#f1f1f1',
                    },
                  }}
                >
                  <TableCell component="th" scope="row">
                    <Typography variant="body1">{assignment.AssignmentName}</Typography>
                  </TableCell>
                  <TableCell align="left">
                    <Typography variant="body1">{assignment.Weighting}%</Typography>
                  </TableCell>
                  <TableCell align="left">
                    <Typography variant="body1">
                      {new Date(assignment.AssignmentEnd).toLocaleDateString()}
                    </Typography>
                  </TableCell>
                  <TableCell align="center">
                    <Button
                      variant="contained"
                      color="primary"
                      size="small"
                      sx={{ textTransform: 'none', borderRadius: '20px' }}
                      onClick={() =>
                        navigate(`/tutor/class/${classID}/assignment/${assignment.AssignmentID}`, {
                          state: {
                            assignmentID: assignment.AssignmentID,
                            assignmentName: assignment.AssignmentName, // Pass assignment name
                            classID,
                            className,
                            term,
                            courseCode, // Pass course code
                            courseID,
                          },
                        })
                      }
                    >
                      View
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      {/* Back Button */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'center',
          marginTop: '20px',
        }}
      >
        <SubmitButton
        label="Back"
        sx={{ marginTop: '10px', marginBottom: '0px' }}
        onClick={() => navigate(-1)} // Go back to the previous page
      />
      </Box>
    </Box>
  );
};

export default TutorAssignments;