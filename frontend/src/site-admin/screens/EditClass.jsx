import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid } from '@mui/material';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom';
import RemoveUserButton from '../components/RemoveUserButton';
import AddTutorButton from '../components/AddTutorButton';
import AddStudentButton from '../components/AddStudentButton';
import Button from '@mui/material/Button';
import AddCoursesCSV from '../components/AddCoursesCSV';
import AddClassMembersCSV from '../components/AddClassMembersCSV'


const EditClass = () => {
  const navigate = useNavigate();
  const { courseId, classId } = useParams(); // Get both courseId and classId from the URL
  const [classInfo, setClassInfo] = useState(null); // Store class info (course name, class name)
  const [tutors, setTutors] = useState([]); // Store tutors
  const [students, setStudents] = useState([]); // Store students
  const [loading, setLoading] = useState(true); // Loading state
  const [error, setError] = useState(null); // Error state
  const [refresh, setRefresh] = useState(true); // Trigger refresh initially to load data
  const [csvDialogOpen, setCsvDialogOpen] = useState(false);

  // Fetch class information, tutors, and students
  useEffect(() => {
    if (!refresh) return; // Only fetch data when refresh is true

    const fetchClassInfo = async () => {
      try {
        const classResponse = await axios.get(`http://localhost:8000/admin/course/${courseId}/class/${classId}`);
        setClassInfo(classResponse.data);
  
        const tutorsResponse = await axios.get(`http://localhost:8000/admin/class/${classId}/tutors`);
        setTutors(tutorsResponse.data);
  
        const studentsResponse = await axios.get(`http://localhost:8000/admin/class/${classId}/students`);
        setStudents(studentsResponse.data);
  
        setLoading(false);
        setRefresh(false); // Reset the refresh state after fetching
      } catch (err) {
        console.error('Failed to load class info:', err);
        setError('Failed to load class info');
        setLoading(false);
      }
    };

    fetchClassInfo();
  }, [courseId, classId, refresh]); // Only trigger useEffect when refresh changes

  // Function to remove a tutor from the class
  const removeTutor = async (tutorZID) => {
    try {
      await axios.delete(`http://localhost:8000/admin/class/${classId}/tutors/${tutorZID}`);
      setRefresh(true); // Trigger refresh after removal
    } catch (err) {
      console.error('Failed to remove tutor:', err);
    }
  };

  // Function to remove a student from the class
  const removeStudent = async (studentZID) => {
    try {
      await axios.delete(`http://localhost:8000/admin/class/${classId}/students/${studentZID}`);
      setRefresh(true); // Trigger refresh after removal
    } catch (err) {
      console.error('Failed to remove student:', err);
    }
  };

  const handleOpenCSV = () => {
    setCsvDialogOpen(true);
  };
  
  // Close the CSV dialog
  const handleCloseCSV = () => {
    setCsvDialogOpen(false);
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  return (
    <Box sx={{ p: 3 }}>
      {classInfo && (
        <>
          {/* Class Information */}
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
              {classInfo.CourseNumber} - Class {classInfo.ClassName}
            </Typography>
          </Box>

          {/* Tutors Section */}
          <Paper elevation={3} sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Tutors
            </Typography>
            {tutors.length > 0 ? (
              tutors.map((tutor) => (
                <Grid
                  key={tutor.TutorID}
                  container
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ p: 1, bgcolor: '#f9f9f9', mb: 1, borderRadius: 1 }}
                >
                  <Typography>
                    {tutor.TutorName} <span style={{ color: 'grey' }}>{tutor.TutorZID}</span>
                  </Typography>
                  <RemoveUserButton onClick={() => removeTutor(tutor.TutorZID)} />
                </Grid>
              ))
            ) : (
              <Typography>No Tutors Assigned</Typography>
            )}
            {console.log(tutors)}
            <AddTutorButton classId={classId} setRefresh={setRefresh} currentTutors={tutors} />
          </Paper>

          {/* Students Section */}
          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Students
            </Typography>
            {students.length > 0 ? (
              students.map((student) => (
                <Grid
                  key={student.StudentID}
                  container
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ p: 1, bgcolor: '#f9f9f9', mb: 1, borderRadius: 1 }}
                >
                  <Typography>
                    {student.StudentName} <span style={{ color: 'grey' }}>{student.StudentZID}</span>
                  </Typography>
                  <RemoveUserButton onClick={() => removeStudent(student.StudentZID)} />
                </Grid>
              ))
            ) : (
              <Typography>No Students Enrolled</Typography>
            )}
            <AddStudentButton classId={classId} setRefresh={setRefresh} currentStudents={students}/>
          </Paper>
        </>
      )}

        <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
          <Button
            variant="contained"
            sx={{ textTransform: 'none', bgcolor: '#fede38', borderRadius: '50px', marginTop: '2px' }}
            onClick={handleOpenCSV} // Open the CSV upload dialog
          >
            + Upload CSV
          </Button>
      </Box>

      <AddClassMembersCSV open={csvDialogOpen} handleClose={handleCloseCSV} classId={classId} setRefresh={setRefresh} />

      {/* Spacer */}
      <Box sx={{ height: 20 }} />
      
      {/* Back Button */}
      <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
        <Button
          variant="contained"
          sx={{ textTransform: 'none', bgcolor: '#fede38', borderRadius: '50px' }}
          onClick={() => {
            navigate(-1);
          }}
        >
          Back
        </Button>
      </Box>
    </Box>
  );
};

export default EditClass;