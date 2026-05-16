import React, { useEffect, useState } from 'react';
import { useLocation, useParams, useNavigate } from 'react-router-dom';
import Box from '@mui/material/Box';
import { styled, Select, MenuItem, Typography, FormControl, InputLabel, Stack } from '@mui/material';
import axios from 'axios';
import SubmitButton from '../../auth/components/SubmitButton';

const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '20px',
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

  const navigate = useNavigate();

  // Fetch submissions when component mounts
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/courseadmin/all/assignment/submissions`, { params: { assignmentID } });
        const submissionsData = response.data;
        
        // Make sure to set the data correctly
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

    fetchSubmissions();
  }, [courseID]);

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

  const applyFilters = (classFilter, statusFilter) => {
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

    setFilteredClasses(filtered);
  };

  useEffect(() => {
    const applyFilters = () => {
      let filtered = submissionsByClass;
  
      // Filter by class
      if (selectedClass !== "All") {
        filtered = Object.keys(submissionsByClass).reduce((acc, classID) => {
          if (classID === selectedClass) {
            acc[classID] = submissionsByClass[classID];
          }
          return acc;
        }, {});
      }
  
      // Filter by submission status
      if (selectedStatus !== "All") {
        filtered = Object.keys(filtered).reduce((acc, classID) => {
          const filteredSubmissions = filtered[classID].Submissions.filter(sub => sub.Status === selectedStatus);
          if (filteredSubmissions.length > 0) {
            acc[classID] = { ...filtered[classID], Submissions: filteredSubmissions };
          }
          return acc;
        }, {});
      }
  
      // Apply search filter
      const finalFilteredClasses = Object.keys(filtered).reduce((acc, classID) => {
        const filteredSubmissions = filtered[classID].Submissions.filter(submission => {
          const search = searchTerm.toLowerCase();
          return (
            submission.Student.StudentName.toLowerCase().includes(search) ||
            submission.Student.StudentZID.toLowerCase().includes(search) ||
            submission.Status.toLowerCase().includes(search)
          );
        });
  
        if (filteredSubmissions.length > 0) {
          acc[classID] = {
            ...filtered[classID],
            Submissions: filteredSubmissions
          };
        }
  
        return acc;
      }, {});
  
      setFilteredClasses(finalFilteredClasses);
    };
  
    applyFilters();
  }, [selectedClass, selectedStatus, searchTerm, submissionsByClass]);
  

  if (loading) return <Typography>Loading submissions...</Typography>;
  if (error) return <Typography>{error}</Typography>;

  return (
    <Body>
      <Typography
        variant="h4"
        sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
      >
        Student Submissions for {title}
      </Typography>

      {/* Filter Section */}
      <Stack 
        direction="row" 
        spacing={2} 
        sx={{ 
          marginBottom: '15px', 
          justifyContent: 'space-between', // Space between the counts and filters
          alignItems: 'center', // Vertically align items
          width: '92.5%' // Ensure it takes up the full width 
        }}
      >
        {/* Left Side: Stats */}
        <Stack direction="row" spacing={2} sx={{ flex: 1, justifyContent: 'flex-start' }}>
          <Typography variant="body1">
            Total Rows: {filteredClasses ? Object.values(filteredClasses).reduce((acc, classData) => acc + classData.Submissions.length, 0) : 0}
          </Typography>
          <Typography variant="body1">
            Released: {filteredClasses ? Object.values(filteredClasses).reduce((acc, classData) => acc + classData.Submissions.filter(sub => sub.Status === 'released').length, 0) : 0}
          </Typography>
          <Typography variant="body1">
            Marking: {filteredClasses ? Object.values(filteredClasses).reduce((acc, classData) => acc + classData.Submissions.filter(sub => sub.Status === 'marking').length, 0) : 0}
          </Typography>
          <Typography variant="body1">
            Pending: {filteredClasses ? Object.values(filteredClasses).reduce((acc, classData) => acc + classData.Submissions.filter(sub => sub.Status === 'pending').length, 0) : 0}
          </Typography>
          <Typography variant="body1">
            Feedback: {filteredClasses ? Object.values(filteredClasses).reduce((acc, classData) => acc + classData.Submissions.filter(sub => sub.Status === 'feedback').length, 0) : 0}
          </Typography>
          <Typography variant="body1">
            Avg. Mark: {
              (() => {
                const allGrades = Object.values(filteredClasses).flatMap(classData => 
                  classData.Submissions
                    .filter(sub => sub.Grade !== null && !isNaN(sub.Grade))
                    .map(sub => parseFloat(sub.Grade))
                );
                const total = allGrades.reduce((acc, grade) => acc + grade, 0);
                return allGrades.length ? (total / allGrades.length).toFixed(2) : 'N/A';
              })()
            }
          </Typography>
        </Stack>

        <Stack direction="row" spacing={2} sx={{ flex: 1, justifyContent: 'flex-end' }}>
          {/* Search Bar */}
          <FormControl sx={{ minWidth: '250px', margin: 'auto' }}>
            <input 
              type="text" 
              placeholder="Search students" 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ margin: 'auto 5px', height: '50px', borderRadius: '5px', border: '1px solid #ccc' }}
            />
          </FormControl>

          {/* Class Filter */}
          <FormControl>
            <InputLabel>Class</InputLabel>
            <Select value={selectedClass} onChange={handleClassFilterChange}>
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
            <InputLabel>Status</InputLabel>
            <Select value={selectedStatus} onChange={handleStatusFilterChange}>
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="released">Released</MenuItem>
              <MenuItem value="pending">Pending</MenuItem>
              <MenuItem value="marking">Marking</MenuItem>
              <MenuItem value="feedback">Feedback</MenuItem>
            </Select>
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
          margin: '5px auto',
          backgroundColor: 'white',
          display: 'flex',
          flexDirection: 'column',
          '&::-webkit-scrollbar': { display: 'none' },  
            msOverflowStyle: 'none', 
            scrollbarWidth: 'none', 
        }}
      >
        {Object.keys(filteredClasses).length === 0 ? (
          <Typography sx={{ textAlign: 'center', color: '#888' }}>
            No submissions found
          </Typography>
        ) : (
          Object.entries(filteredClasses).map(([classID, classData]) => (
            <Box key={classID} sx={{ marginBottom: '20px' }}>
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
                  padding: '10px'
                }}
              >
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  {/* Section 1: Student Details */}
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body1" sx={{ fontWeight: 'bold', color: '#333' }}>
                      {submission.Student.StudentName} ({submission.Student.StudentZID})
                    </Typography>
                  </Box>

                  {/* Section 2: Submission Status & Grade */}
                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body">
                      <span style={{ fontWeight: 'bold', color: '#333' }}>Status: </span>
                      <span
                        style={{
                          color: submission.Status === 'released' ? '#4CAF50' // Green
                            : submission.Status === 'pending' ? 'red' // Red
                            : submission.Status === 'marking' ? '#FF9800' // Orange
                            : submission.Status === 'feedback' ? '#03A9F4' // Blue
                            : '#666', // Default gray
                        }}
                      >
                        {submission.Status}
                      </span>
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#666' }}>
                      <span style={{ fontWeight: 'bold', color: '#333' }}>Grade: </span>
                      <span>{submission.Grade ? submission.Grade : 'N/A'}</span>
                    </Typography>
                    <Typography variant="body1" sx={{ color: '#666' }}>
                    <span style={{ fontWeight: 'bold', color: '#333' }}>Submission Date: </span>
                    <span>{submission.SubmissionDate ? new Date(submission.SubmissionDate).toLocaleString() : 'No submission yet'}</span>
                    </Typography>
                  </Box>

                  {/* Section 3: Action Buttons */}
                  <Box sx={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
                    <SubmitButton
                      label='View Submission'
                      sx={{ marginTop: '5px', marginBottom: '5px' }}
                      onClick={() => navigate(`/courseadmin/course/${courseID}/student/${submission.StudentID}/submission`)}
                    />
                  </Box>
                </Box>
              </Box>
            ))}
          </Box>
          ))
        )}
      </Box>

      <SubmitButton 
        label="Back" 
        sx={{marginTop: '10px',marginBottom: '0px'}}
        onClick={() => navigate(-1)}  // Go back to the previous page
      />
    </Body>
  );
}

export default AssignmentSubmissions;


