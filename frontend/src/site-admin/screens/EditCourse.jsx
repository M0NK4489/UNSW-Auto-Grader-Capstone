import React, { useEffect, useState } from 'react';
import { Box, Typography, Paper, Grid, Button } from '@mui/material';
import axios from 'axios';
import { useParams, useNavigate } from 'react-router-dom'; 
import RemoveUserButton from '../components/RemoveUserButton';
import AddCourseAdminButton from '../components/AddCourseAdminButton';
import AddClassButton from '../components/AddClassButton';
import EditClassButton from '../components/EditClassButton';
import AddClassesCSV from '../components/AddClassesCSV'; // Import AddClassesCSV

const EditCourse = () => {
  const { courseId } = useParams();
  const [courseInfo, setCourseInfo] = useState(null);
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refresh, setRefresh] = useState(false);
  const [csvDialogOpen, setCsvDialogOpen] = useState(false); // State to manage CSV dialog
  const navigate = useNavigate();

  useEffect(() => {
    const fetchCourseInfo = async () => {
      try {
        const courseResponse = await axios.get(`http://localhost:8000/admin/course/${courseId}`);
        setCourseInfo(courseResponse.data);

        const classesResponse = await axios.get(`http://localhost:8000/admin/course/${courseId}/classes`);
        setClasses(classesResponse.data);

        setLoading(false);
        setRefresh(false);
      } catch (err) {
        setError('Failed to load course info');
        setLoading(false);
      }
    };

    fetchCourseInfo();
  }, [courseId, refresh]);

  const handleRemoveClass = async (classId) => {
    try {
      await axios.delete(`http://localhost:8000/admin/course/class/${classId}`);
      setRefresh(true);
    } catch (error) {
      console.error('Failed to remove class:', error);
    }
  };

  const handleEditClass = (classId) => {
    navigate(`/siteadmin/course/${courseId}/class/${classId}`);
  };

  const handleRemoveLecturer = async (zid) => {
    try {
      await axios.delete(`http://localhost:8000/admin/course/${courseId}/staff/${zid}`);
      setRefresh(true);
    } catch (error) {
      console.error('Failed to remove lecturer:', error);
    }
  };
  
  const handleOpenCSVDialog = () => {
    setCsvDialogOpen(true);
  };

  const handleCloseCSVDialog = () => {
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
      {courseInfo && (
        <>
          <Box sx={{ mb: 3 }}>
            <Typography variant="h4" sx={{ fontWeight: 'bold', mb: 1 }}>
              {courseInfo.CourseNumber}
            </Typography>
            <Typography variant="h6" sx={{ color: 'grey' }}>
              {courseInfo.CourseName}
            </Typography>
            <Typography variant="subtitle1" sx={{ color: 'grey' }}>
              Term: {courseInfo.TermName}
            </Typography>
          </Box>

          <Paper elevation={3} sx={{ p: 2, mb: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Lecturers / Course Admins
            </Typography>
            {courseInfo.Lecturers && courseInfo.Lecturers.length > 0 ? (
              courseInfo.Lecturers.map((lecturer) => (
                <Grid
                  key={lecturer.zid}
                  container
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ p: 1, bgcolor: '#f9f9f9', mb: 1, borderRadius: 1 }}
                >
                  <Typography>
                    {lecturer.name} <span style={{ color: 'grey' }}>{lecturer.zid}</span>
                  </Typography>
                  <RemoveUserButton onClick={() => handleRemoveLecturer(lecturer.zid)} />
                </Grid>
              ))
            ) : (
              <Typography>No Lecturers Assigned</Typography>
            )}
            <AddCourseAdminButton courseId={courseId} setRefresh={setRefresh} currentAdmins={courseInfo.Lecturers} />
          </Paper>

          <Paper elevation={3} sx={{ p: 2 }}>
            <Typography variant="h6" sx={{ mb: 1 }}>
              Classes
            </Typography>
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
                    <RemoveUserButton onClick={() => handleRemoveClass(classItem.ClassID)} />
                  </Box>
                </Grid>
              ))
            ) : (
              <Typography>No Classes Assigned</Typography>
            )}
            <AddClassButton courseId={courseId} setRefresh={setRefresh} />
          </Paper>

          {/* Add Classes CSV Import Button */}
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
            <Button
              variant="contained"
              sx={{ textTransform: 'none', bgcolor: '#fede38', borderRadius: '50px' }}
              onClick={handleOpenCSVDialog} // Open the CSV import dialog for classes
            >
              + Import Classes from CSV
            </Button>
          </Box>

          {/* CSV Import Dialog */}
          <AddClassesCSV open={csvDialogOpen} handleClose={handleCloseCSVDialog} courseId={courseId} setRefresh={setRefresh} />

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
        </>
      )}
    </Box>
  );
};

export default EditCourse;
