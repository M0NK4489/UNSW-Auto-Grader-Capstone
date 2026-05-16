import React, { useEffect, useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import { styled, Select, MenuItem, Typography, FormControl, InputLabel, Stack, Grid, Switch, Button, 
Dialog, DialogTitle, DialogActions, DialogContent  } from '@mui/material';
import axios from 'axios';
import SubmitButton from '../../auth/components/SubmitButton';
import { Gauge, gaugeClasses } from '@mui/x-charts/Gauge';
import SubmissionsPieChart from '../components/SubmissionsPieChart';
import { BarChart } from '@mui/x-charts/BarChart';
import SubmissionBarChart from '../components/SubmissionBarChart';


const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'stretch',
  width: '100%',
  height: '95%',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  }
});


const AssignmentSubmissions = () => {
  const { courseID } = useParams();
  const { state } = useLocation();
  const title = state.assignmentName;
  const assignmentID = state.assignmentID;
  const [submissionsByClass, setSubmissionsByClass] = useState({});
  const [filteredClasses, setFilteredClasses] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [searchTerm, setSearchTerm] = useState('');
  const [assVisible, setAssVisible] = useState(state.assVisible)
  const [canSubmit, setCanSubmit] = useState(state.canSubmit)
  const [feedbackVisible, setFeedbackVisible] = useState(state.feedbackVisible)
  const [IsAutoMarked, setIsAutoMarked] = useState(false)
  const [open, setOpen] = useState(false);
  const [marksAvailable, setMarksAvailable] = useState(null)


  // const [selectedGauge, setSelectedGauge] = useState('')

  const navigate = useNavigate();

    
  const handleOpen = () => setOpen(true);
  const handleClose = () => setOpen(false);

  const fetchSubmissions = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/courseadmin/all/assignment/submissions`, { params: { assignmentID } });
      console.log( response.data[0])

      const submissionsData = response.data[0];

      // Make sure to set the data correctly
      setAssVisible(response.data[1]['AssVisible'])
      setCanSubmit(response.data[1]['CanSubmit'])
      setFeedbackVisible(response.data[1]['FeedbackVisible'])
      setIsAutoMarked(response.data[1]['IsAutoMarked'])
      setMarksAvailable(response.data[1]['MarksAvailable'])
      console.log(submissionsData)
      console.log(response.data[1])
      if (submissionsData && typeof submissionsData === "object") {
        setSubmissionsByClass(submissionsData);
        setFilteredClasses(submissionsData); // Initialize with full data
      } else {
        console.error("Unexpected data format:", submissionsData);
        setSubmissionsByClass({});
        setFilteredClasses({});
      }

      console.log(submissionsData)
      
      setLoading(false);
    } catch (err) {
      setError('Failed to load submissions');
      setLoading(false);
    }
  };

  // Fetch submissions when component mounts
  useEffect(() => {
    

    fetchSubmissions();
  }, []);


  const handleClassFilterChange = (e) => {
    const selectedClassID = e.target.value;
    setSelectedClass(selectedClassID);
    applyFilters(selectedClassID, selectedStatus);
  };

  const handleStatusFilterChange = (e) => {
    const selectedStatus = e.target.value;
    setSelectedStatus(selectedStatus);
    applyFilters(selectedClass, selectedStatus);
  };

  const handleSearchChange = (e) => {
    const term = e.target.value;
    setSearchTerm(term);
    applyFilters(selectedClass, selectedStatus, term);
  };

  const handleAssVisChange = async (event) => {
    const newVisibleState = event.target.checked;
    console.log(newVisibleState)
    console.log(assignmentID)
    try {
      // Make an API call to update the database
      await axios.post('http://localhost:8000/courseadmin/assignment/visibility', null, {
        params: {visible: newVisibleState, assignmentID: assignmentID}  
      });
      
      // Update the local state only if the API call is successful
      setAssVisible(newVisibleState);
      fetchSubmissions()
    } catch (error) {
      console.error("Failed to update visibility on backend:", error);
      alert("Failed to update assignment visibility.");
    }
  };

  const handleCanSubmitChange = async (event) => {
    const newCanSubmit = event.target.checked;
    console.log(newCanSubmit)
    console.log()
    try {
      // Make an API call to update the database
      await axios.post('http://localhost:8000/courseadmin/assignment/update/submitting', null, {
        params: {canSubmit: newCanSubmit, assignmentID: assignmentID}  
      });
      
      // Update the local state only if the API call is successful
      // setAssVisible(newVisibleState);
      setCanSubmit(newCanSubmit)
      fetchSubmissions()
    } catch (error) {
      console.error("Failed to update CanSubmit on backend:", error);
      alert("Failed to update CanSubmit on backend.");
    }
  };

  const handleFeedbackVisibleChange = async (event) => {
    const newFeedbackvisible = event.target.checked;
    console.log(newFeedbackvisible)
    console.log()
    try {
      // Make an API call to update the database
      await axios.post('http://localhost:8000/courseadmin/assignment/update/feedbackvisibility', null, {
        params: {feedbackVisible: newFeedbackvisible, assignmentID: assignmentID}  
      });
      
      // Update the local state only if the API call is successful
      // setAssVisible(newVisibleState);
      setFeedbackVisible(newFeedbackvisible)
      fetchSubmissions()

    } catch (error) {
      console.error("Failed to update FeedbackVisible on backend:", error);
      alert("Failed to update FeedbackVisible on backend.");
    }
  };

  const handleExport = async () => {
    try {
      const response = await axios.get(
        `http://localhost:8000/courseadmin/export_course_submissions`,
        {
          params: { assignmentID },
        }
      );
  
      const jsonData = response.data;
  
      if (!jsonData || jsonData.length === 0) {
        alert("No submissions data available to export.");
        return;
      }
  
      let csvContent = "data:text/csv;charset=utf-8,%EF%BB%BF";
  
      // Add headers
      csvContent += [
        "SubmissionID",
        "AssignmentID",
        "AssignmentName",
        "StudentID",
        "StudentName",
        "SubmissionDate",
        "Status",
        "Grade",
        "Feedback",
        "TestcasesPassed"
      ].join(",") + "\n";
  
      // Add rows
      jsonData.forEach((submission) => {
        csvContent += [
          submission.SubmissionID,
          submission.AssignmentID,
          submission.AssignmentName,
          submission.StudentID,
          submission.StudentName,
          submission.SubmissionDate, // This is already formatted as one cell in the backend
          submission.Status,
          submission.Grade,
          submission.Feedback,
          submission.TestcasesPassed
        ].join(",") + "\n";
      });
  
      // Create and trigger the download
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `assignment_${assignmentID}_submissions.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error("Failed to export submissions:", error.response || error.message || error);
      alert("Failed to export submissions. Please try again.");
    }
  };


  // FLORA THIS IS THE API CALL FROM THE FRONTEND TO RUN AUTO TEST
  const handleAutoTest = async () => {
    try {
      console.log(title)
      console.log(assignmentID)
      const assignmentName = title
      console.log("Running autotest...");
      const response = await axios.get('http://localhost:8000/courseadmin/run_autotest', {
        params: {
          assignmentID,
          assignmentName,
        },
        }
      );

      console.log('Autotest started:', response.data);
      handleClose()
      
      fetchSubmissions();
  
    } catch (error) {
      console.error("Failed to run autotest:", error);
      alert("Failed to run autotest. Please try again.");
    }
  };

  const applyFilters = (classFilter, statusFilter, searchTerm) => {
    let filtered = submissionsByClass;

    // Filter by class
    if (classFilter !== "All") {
        filtered = Object.keys(submissionsByClass).reduce((acc, classID) => {
            if (classID === classFilter) {
                acc[classID] = submissionsByClass[classID];
            }
            return acc;
        }, {});
    }

    // Filter by submission status
    if (statusFilter !== "All") {
        filtered = Object.keys(filtered).reduce((acc, classID) => {
            const filteredSubmissions = filtered[classID].Submissions.filter(sub => sub.Status === statusFilter);
            if (filteredSubmissions.length > 0) {
                acc[classID] = { ...filtered[classID], Submissions: filteredSubmissions };
            }
            return acc;
        }, {});
    }

    // Apply search filter
    if (searchTerm) {
        const search = searchTerm.toLowerCase();
        filtered = Object.keys(filtered).reduce((acc, classID) => {
            const filteredSubmissions = filtered[classID].Submissions.filter(submission => {
                return (
                    submission.Student.StudentName.toLowerCase().includes(search) ||
                    submission.Student.StudentZID.toLowerCase().includes(search) ||
                    submission.Status.toLowerCase().includes(search) ||
                    submission.Student.ELS.toString().includes(search)
                );
            });

            if (filteredSubmissions.length > 0) {
                acc[classID] = {
                    ...filtered[classID],
                    Submissions: filteredSubmissions,
                };
            }

            return acc;
        }, {});
    }

    setFilteredClasses(filtered);
};

  const calculateStatusData = () => {
    const totalSubmissions = Object.values(filteredClasses).reduce((acc, classData) => acc + classData.Submissions.length, 0);
    const statuses = ['pending release', 'no submission', 'submitted', 'marking', 'feedback'];
    
    return statuses.map((status) => {
      const count = Object.values(filteredClasses).reduce((acc, classData) => acc + classData.Submissions.filter(sub => sub.Status === status).length, 0);
      const percentage = totalSubmissions ? Math.round((count / totalSubmissions) * 100) : 0;
      return { status, value: percentage };
    });
  };


  const calculateGradeData = () => {
    const gradeRanges = {
      '0-25': { low: 0, high: 0 },
      '26-50': { low: 0, high: 0 },
      '51-75': { low: 0, high: 0 },
      '76-100': { low: 0, high: 0 },
    };

    Object.values(filteredClasses).forEach((classData) => {
      classData.Submissions.forEach((submission) => {
        if (submission.Grade !== null) {
          const grade = submission.Grade;
          if (grade/marksAvailable*100 >= 0 && grade/marksAvailable*100 <= 25) {
            if (grade/marksAvailable*100 <= 12.5) gradeRanges['0-25'].low += 1;
            else gradeRanges['0-25'].high += 1;
          } else if (grade/marksAvailable*100 >= 26 && grade/marksAvailable*100 <= 50) {
            if (grade/marksAvailable <= 37.5) gradeRanges['26-50'].low += 1;
            else gradeRanges['26-50'].high += 1;
          } else if (grade/marksAvailable*100 >= 51 && grade/marksAvailable*100 <= 75) {
            if (grade/marksAvailable*100 <= 62.5) gradeRanges['51-75'].low += 1;
            else gradeRanges['51-75'].high += 1;
          } else if (grade/marksAvailable*100 >= 76 && grade/marksAvailable*100 <= 100) {
            if (grade/marksAvailable*100 <= 87.5) gradeRanges['76-100'].low += 1;
            else gradeRanges['76-100'].high += 1;
          }
        }
      });
    });

    return [
      { range: '0-25', low: gradeRanges['0-25'].low, high: gradeRanges['0-25'].high },
      { range: '26-50', low: gradeRanges['26-50'].low, high: gradeRanges['26-50'].high },
      { range: '51-75', low: gradeRanges['51-75'].low, high: gradeRanges['51-75'].high },
      { range: '76-100', low: gradeRanges['76-100'].low, high: gradeRanges['76-100'].high },
    ];
  };

  if (loading) return <Typography>Loading submissions...</Typography>;
  if (error) return <Typography>{error}</Typography>;

  return (
    <>
    <Body>
      
      <Box sx={{flexGrow: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '0px 20px 20px 20px',
      width: '100%', // I NEED THIS BOX TO SHRINK PROPORTIONAL TO THE CHART BOXES
      height: '95%',}}>
      <Typography
        variant="h5"
        sx={{ margin: '0px 0px 0px 0px', fontWeight: 'bold', color: '#5C5C5C' }}
      >
        Submissions for: {title}
      </Typography>

      {/* Filter Section */}
      <Stack 
        direction="row" 
        sx={{ 
          justifyContent: 'space-evenly', // Space between the counts and filters
          alignItems: 'center', // Vertically align items
          width: '92.5%', // Ensure it takes up the full width 
          height: '10vh'
          }}
      >


        <Stack direction="row" sx={{ flex: 1, justifyContent: 'flex-start', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Search Bar */}
          <FormControl sx={{ minWidth: '125px' }}>
            <input 
              type="text" 
              placeholder="Search students" 
              value={searchTerm}
              onChange={(e) => handleSearchChange(e)}
              style={{ margin: 'auto 5px', height: '30px', borderRadius: '5px', border: '1px solid #ccc', marginRight: '20px' }}
            />
          </FormControl>

          {/* Class Filter */}
          <FormControl>
            <Select value={selectedClass} onChange={handleClassFilterChange} 
            sx={{height: '35px', marginLeft:'0px', fontSize: '14px', marginRight: '20px' }} >
              <MenuItem value="All">All Classes</MenuItem>
              {Object.keys(submissionsByClass).map(classID => (
                <MenuItem key={classID} value={classID}>
                  {submissionsByClass[classID].ClassName}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          {/* Status Filter */}
          <FormControl>
            <Select value={selectedStatus} onChange={handleStatusFilterChange} 
            sx={{height: '35px', marginLeft:'0px', fontSize: '14px', marginRight: '20px'}}>
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="pending release">Pending Release</MenuItem>
              <MenuItem value="no submission">No Submission</MenuItem>
              <MenuItem value="submitted">Submitted</MenuItem>
              <MenuItem value="marking">Marking</MenuItem>
              <MenuItem value="feedback">Feedback</MenuItem>
            </Select>
          </FormControl>

          <FormControl>
            <Box sx={{display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'flex-start', marginLeft: '10px'}}>
            <Button
              variant="contained"
              color="primary"
              sx={{ textTransform: 'none', borderRadius: '20px', marginRight: '10px' }}
              disabled={!IsAutoMarked} 
              onClick={handleOpen}>
                Automark
            </Button>
            <Button
              variant="contained"
              color="primary"
              sx={{ textTransform: 'none', borderRadius: '20px' }}
              onClick={handleExport}>
                Export Submissions
            </Button>
            <Dialog open={open} onClose={handleClose}>
              <DialogTitle>Run Autotest</DialogTitle>
              <DialogContent>
                <p>Are you sure you want to run the autotest for the assignment: {title}?</p>
              </DialogContent>
              <DialogActions>
                <Button onClick={handleClose} color="secondary">
                  Cancel
                </Button>
                <Button type="run-tests" onClick={handleAutoTest} color="primary">
                  Run
                </Button>
              </DialogActions>
            </Dialog>
          </Box>
          </FormControl>
          
        </Stack>
      </Stack>



      {/* Student submissions box */}
      <Box
        sx={{
          border: '1px solid #ccc',
          borderRadius: '10px',
          overflowY: 'auto',
          padding: '20px',
          width: '90%',
          height: '80vh',
          // margin: '5px auto',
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
        }}
      >
        {Object.keys(filteredClasses).length === 0 ? (
          <Typography sx={{ textAlign: 'center', color: '#888' }}>
            No submissions found
          </Typography>
        ) : (
          Object.entries(filteredClasses).map(([classID, classData]) => (
            <Box key={classID} sx={{ display: 'flex', marginBottom: '20px', flexDirection: 'column' }}>
              <Typography variant="h5" sx={{ marginBottom: '10px' }}>{classData.ClassName}</Typography>
              {classData.Submissions.map((submission, index) => (
              <Box
                key={index}
                sx={{
                  marginBottom: '10px',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                  backgroundColor: '#f9f9f9',
                  boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
                  padding: '10px',
                  justifyContent: 'space-between'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {/* Section 1: Student Details */}
                  <Box sx={{ flex: 1}}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#333', fontSize: '13px'}}>
                      {submission.Student.StudentName}
                    </Typography>

                    <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#333', fontSize: '13px' }}>
                      ({submission.Student.StudentZID})
                    </Typography>

                    <Typography variant="body1" sx={{  }}>
                      <span style={{ fontWeight: 'bold', color: '#333', fontSize: '13px'}}>ELS: </span>
                      <span style={{ fontSize: '13px' }}>{submission.Student.ELS.toString()}</span>
                    </Typography>
                    
                  </Box>

                  {/* Section 2: Submission Status & Grade */}
                  <Box sx={{ flex: 2 }}>
                    <Typography variant="body">
                      <span style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', }}>Status: </span>
                      <span
                        style={{
                          fontSize: '12px',
                          color: submission.Status === 'submitted' ? '#4CAF50' // Green
                            : submission.Status === 'no submission' ? 'red' // Red
                            : submission.Status === 'marking' ? '#FF9800' // Orange
                            : submission.Status === 'feedback' ? '#03A9F4' // Blue
                            : '#666', // Default gray
                        }}
                      >
                        {submission.Status}
                      </span>
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#666' }}>
                      <span style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', }}>Grade: </span>
                      <span style={{fontSize: '12px',}}>{submission.Grade !== null ? `${(submission.Grade / marksAvailable * 100).toFixed(2)}%` : 'N/A'}</span>
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#666' }}>
                    <span style={{ fontWeight: 'bold', color: '#333', fontSize: '12px', }}>Submission Date: </span>
                    <span style={{fontSize: '12px',}}>{submission.SubmissionDate ? new Date(submission.SubmissionDate).toLocaleString() : 'No submission yet'}</span>
                    </Typography>
                  </Box>

                  {/* Section 3: Action Buttons */}
                  <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                    <SubmitButton
                      label='View Submission'
                      sx={{ marginTop: '5px', marginBottom: '5px', fontSize: '12px' }}
                      onClick={() => navigate(`/courseadmin/assignment/${assignmentID}/student/${submission.StudentID}/submission`, {state: {courseID: courseID, isAutoMarked: IsAutoMarked}})}
                    />
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
          ))
        )}
      </Box>

      </Box>



      <Box sx={{flexGrow: 1,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      padding: '0px 20px 20px 20px',
      width: '100%',
      height: '95%',}}>
        <Typography
        variant="h5"
        sx={{ margin: '0px 0px 0px 0px', fontWeight: 'bold', color: '#5C5C5C' }}>
        Submission Statistics
      </Typography>
      
      {/* <Box>
        <Typography
              variant="h6"
              sx={{color: '#5C5C5C' }}>
              Make Visible to Students:
          </Typography>
        </Box> */}

      <Stack 
        direction="row"  
        sx={{ 
          width: '92.5%', // Ensure it takes up the full width 
          height: '10vh',
          alignItems: 'center',
          justifyContent: 'space-evenly', flexWrap: 'wrap'
        }}>
          <Box sx={{display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start'}}>
            <Typography
              sx={{color: '#5C5C5C', fontSize: '0.875rem' }}>
              Assignment Visible:
            </Typography>
            <Switch checked={assVisible} onChange={handleAssVisChange}/>
          </Box>

          <Box sx={{display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',}}>
            <Typography
              sx={{color: '#5C5C5C', fontSize: '0.875rem' }}>
              Can Submit:
            </Typography>
            <Switch checked={canSubmit} onChange={handleCanSubmitChange} />
          </Box>

          <Box sx={{display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'flex-start',}}>
            <Typography
              sx={{color: '#5C5C5C', fontSize: '0.875rem' }}>
              Feedback Visible:
            </Typography>
            <Switch name="feedback-visible" checked={feedbackVisible} onChange={handleFeedbackVisibleChange} />
          </Box>
            
        </Stack>

          <Box
            sx={{
              width: '100%',
              height: '100%',
              backgroundColor: 'transparent',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
            <SubmissionsPieChart data={calculateStatusData()}/>

          </Box>

          <Box
            sx={{
              width: '100%',
              height: '100%',
              backgroundColor: 'transparent',
              display: 'flex',
              flexDirection: 'column',
            }}
          >
          <SubmissionBarChart data={calculateGradeData()}/>
          </Box>
      </Box>
    </Body>
    <SubmitButton
      label='Back'
      sx={{ marginTop: '5px', marginBottom: '5px', fontSize: '12px' }}
      onClick={() => navigate(-1)}
    />
    </>
  );
}

export default AssignmentSubmissions;



