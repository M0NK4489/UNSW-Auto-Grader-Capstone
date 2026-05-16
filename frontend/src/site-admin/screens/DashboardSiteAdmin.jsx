import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import NewTeachingPeriodPopUp from '../components/NewTeachingPeriodPopUp';
import NewCoursePopUp from '../components/NewCoursePopup';
import AddCoursesCSV from '../components/AddCoursesCSV';
import RemoveCourseButton from '../components/RemoveCourseButton';
import RunningCoursesCheckbox from '../components/RunningCoursesCheckbox';
import UpcomingCoursesCheckbox from '../components/UpcomingCoursesCheckbox';
import AddCourseButton from '../components/AddCourseButton';
import Badge from '@mui/material/Chip';
import RemoveTermButton from '../components/RemoveTermButton';
import Accordion from '@mui/material/Accordion';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import dayjs from 'dayjs';

const DashboardSiteAdmin = () => {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [selectedTermId, setSelectedTermId] = useState(null);
  const [teachingPeriods, setTeachingPeriods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [csvDialogOpen, setCsvDialogOpen] = useState(false);
  const [showRunningCourses, setShowRunningCourses] = useState(false);
  const [showUpcomingCourses, setShowUpcomingCourses] = useState(false);

  // Function to fetch teaching periods from the backend
  const fetchTeachingPeriods = async () => {
    try {
      const response = await axios.get('http://localhost:8000/admin/courses_by_term');
      console.log('Response data:', response.data);
      setTeachingPeriods(response.data);
      setLoading(false);
    } catch (err) {
      console.error('Error fetching courses:', err.response?.data || err.message);
      setError('Failed to load courses');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachingPeriods();
  }, []);

  // Function to handle edit button click
  const handleEditClick = (courseId) => {
    navigate(`/siteadmin/editcourse/${courseId}`);
  };

  // Open the popup for creating a new teaching period
  const handleOpenPopup = () => {
    setOpen(true);
  };

  // Close the popup for creating a new teaching period
  const handleClosePopup = () => {
    setOpen(false);
  };

  // Refresh teaching periods after a new term is added
  const handleSave = () => {
    setLoading(true);
    fetchTeachingPeriods();
  };

  // Handle opening of "Add Course" dialog and store the term ID for the selected term
  const handleDialogOpen = (termId) => {
    setSelectedTermId(termId);
    setDialogOpen(true);
  };

  // Handle closing of "Add Course" dialog
  const handleDialogClose = () => {
    setDialogOpen(false);
    setSelectedTermId(null);
    fetchTeachingPeriods();
  };

  // Open the CSV dialog
  const handleOpenCSV = () => {
    setCsvDialogOpen(true);
  };

  // Close the CSV dialog
  const handleCloseCSV = () => {
    setCsvDialogOpen(false);
  };

  // Determine the term's status based on today's date
  const determineTermStatus = (termStart, termEnd) => {
    const today = new Date();
    const startDate = new Date(termStart);
    const endDate = new Date(termEnd);

    if (today >= startDate && today <= endDate) {
      return 'Running';
    } else if (today < startDate) {
      return 'Upcoming';
    } else {
      return 'Archived';
    }
  };

  if (loading) {
    return <Typography>Loading...</Typography>;
  }

  if (error) {
    return <Typography color="error">{error}</Typography>;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'Running':
        return 'green';
      case 'Archived':
        return 'gray';
      default:
        return 'orange';
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Box sx={{display:'flex', flexDirection:'column', gap:'20px'
      }}>
        <Box>
          <Typography variant='body_h1'>
            Teaching Periods
          </Typography>
        </Box>
        {/* Top Section */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
          {/* Checkbox for Upcoming courses */}
          <UpcomingCoursesCheckbox
            showUpcomingCourses={showUpcomingCourses}
            setShowUpcomingCourses={setShowUpcomingCourses}
          />
          {/* Running Courses Checkbox */}
          <RunningCoursesCheckbox
            showRunningCourses={showRunningCourses}
            setShowRunningCourses={setShowRunningCourses}
          />
          {/* Upload CSV Button */}
          <Button
            variant="contained"
            sx={{ textTransform: 'none', bgcolor: '#fede38', borderRadius: '50px' }}
            onClick={handleOpenCSV} // Open the CSV upload dialog
          >
            + Upload CSV
          </Button>
          {/* TEACHING PERIOD BUTTON */}
          <Button
            variant="contained"
            color="primary"
            type="term"
            sx={{ textTransform: 'none', borderRadius: '50px' }}
            onClick={handleOpenPopup}
          >
            + Create Teaching Period
          </Button>
        </Box>
      </Box>

      {/* Teaching Periods List */}
      {Object.entries(teachingPeriods).map(([termKey, termObj], index) => {
        const termStatus = determineTermStatus(termObj.TermStart, termObj.TermEnd);

            // Determine if any filters are applied
        const isFilterApplied = showRunningCourses || showUpcomingCourses;

        if (isFilterApplied) {
          // If filters are applied, check if the term's status matches any of the selected statuses
          if (
            (showRunningCourses && termStatus === 'Running') ||
            (showUpcomingCourses && termStatus === 'Upcoming')
          ) {
            // Show this term
          } else {
            // Skip this term
            return null;
          }
        }
        return (
          <Accordion key={index} sx={{ mb: 0 }}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              aria-controls={`panel${index}-content`}
              id={`panel${index}-header`}
            >
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 2 }}>
                {/*Term Title*/}
                  <Typography
                    variant="h6"
                    sx={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}
                  >
                    {`${termObj.TermName}`} Courses
                  </Typography>

                  {/* Display the term status badge in the summary */}
                  <Badge
                    label={termStatus}
                    sx={{
                      backgroundColor: getStatusColor(termStatus),
                      color: '#fff',
                      fontFamily: 'Outfit',
                      fontWeight: 500,
                      zIndex: '1',
                      marginBottom: '6px',
                    }}
                  />
                  {/* Add Course Button */}
                  <AddCourseButton
                    termId={termObj.TermID} 
                    handleDialogOpen={handleDialogOpen} 
                  />
                  </Box>
                {/*Remove Button*/}
                <RemoveTermButton termId={termObj.TermID} onRemove={fetchTeachingPeriods} />
              </Box>
            </AccordionSummary>
            <AccordionDetails>
              {/* Show the period (start to end date) for the teaching period */}
              <Typography variant="subtitle1" sx={{ color: '#666', mb: 2 }}>
                {`Period: ${dayjs(termObj.TermStart).format('DD/MM/YYYY')} ~ ${dayjs(termObj.TermEnd).format('DD/MM/YYYY')}`}
              </Typography>

              {termObj?.Courses && termObj.Courses.length > 0 && (
                <Grid container spacing={2} sx={{ mb: 2 }}>
                  {termObj.Courses.map((course) => (
                    <Grid key={course.CourseID} item xs={12}>
                      <Box
                        sx={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          p: 2,
                          bgcolor: '#f0f8ff',
                          borderRadius: 1,
                        }}
                      >
                        <Typography
                          sx={{ overflow: 'hidden', whiteSpace: 'nowrap', textOverflow: 'ellipsis' }}
                        >{`${course.CourseNumber} - ${course.CourseName}`}</Typography>
                        <Box sx={{ display: 'flex', flexDirection: 'row', justifyContent: 'space-evenly' }}>
                          <Typography sx={{ marginRight: '20px' }}>{course.EnrolledStudents} students</Typography>
                          <RemoveCourseButton courseId={course.CourseID} onRemove={fetchTeachingPeriods} />
                          <Button
                            variant="contained"
                            color="info"
                            size="small"
                            sx={{ textTransform: 'none', borderRadius: '50px' }}
                            onClick={() => handleEditClick(course.CourseID)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="contained"
                            color="primary"
                            size="small"
                            sx={{ textTransform: 'none', borderRadius: '50px', marginLeft: '10px' }}
                            onClick={() => {
                              navigate(`/courseadmin/course/${termObj.TermName}/${course.CourseName}`, {
                                state: { course, termObj },
                              });
                            }}
                          >
                            Assignments
                          </Button>
                        </Box>
                      </Box>
                    </Grid>
                  ))}
                </Grid>
              )}
            </AccordionDetails>
          </Accordion>
        );
      })}

      {/* New Teaching Period Popup */}
      <NewTeachingPeriodPopUp open={open} handleClose={handleClosePopup} onSave={handleSave} />

      {/* New Course Pop-up */}
      {selectedTermId && (
        <NewCoursePopUp open={dialogOpen} handleClose={handleDialogClose} termId={selectedTermId} />
      )}

      {/* Add CSV Pop-up */}
      <AddCoursesCSV open={csvDialogOpen} handleClose={handleCloseCSV} onSave={handleSave} />
    </Box>
  );
};

export default DashboardSiteAdmin;
