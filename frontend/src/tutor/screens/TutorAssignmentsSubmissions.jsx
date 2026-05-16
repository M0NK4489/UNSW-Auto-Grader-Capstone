import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom'; // Add useLocation
import Box from '@mui/material/Box';
import { styled, Select, MenuItem, Typography, FormControl, InputLabel, Stack } from '@mui/material';
import axios from 'axios';
import SubmitButton from '../../auth/components/SubmitButton';
import { useUser } from '../../UserContext';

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

const TutorAssignmentSubmissions = () => {
  const { classID, assignmentID } = useParams();
  const { state } = useLocation(); // Get state from the previous page (courseCode and assignmentName)
  const [submissions, setSubmissions] = useState([]);
  const [filteredSubmissions, setFilteredSubmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const { user } = useUser();
  const courseID = state.courseID
  const navigate = useNavigate();
  const [isAutoMarked, setIsAutoMarked] = useState(false)



  // Fetch submissions on component mount
  useEffect(() => {
    const fetchSubmissions = async () => {
      try {
        const response = await axios.get(`http://localhost:8000/tutor/class/${classID}/assignments/${assignmentID}/submissions`, {
          params: { tutorZid: user.zid }
        });
        const submissionsData = response.data || [];
        console.log(response.data)
        setSubmissions(submissionsData);
        setFilteredSubmissions(submissionsData);
        setLoading(false);
      } catch (err) {
        setError('Failed to load submissions');
        console.log(err)
        setLoading(false);
      }
    };

    fetchSubmissions();
  }, [classID, assignmentID, user.zid]);

  // Handle status filter change
  const handleStatusFilterChange = (e) => {
    setSelectedStatus(e.target.value);
    applyFilters(e.target.value, searchTerm);
  };

  // Apply filters for search term and status
  const applyFilters = (statusFilter, search) => {
    let filtered = submissions;

    // Filter by status
    if (statusFilter !== 'All') {
      filtered = filtered.filter(sub => sub.Status === statusFilter);
    }

    // Filter by search term
    if (search) {
      filtered = filtered.filter(submission => {
        const lowerSearch = search.toLowerCase();
        return (
          submission.Student.StudentName.toLowerCase().includes(lowerSearch) ||
          submission.Student.StudentZID.toLowerCase().includes(lowerSearch)
        );
      });
    }

    setFilteredSubmissions(filtered);
  };

  // Handle search term change
  const handleSearchTermChange = (e) => {
    setSearchTerm(e.target.value);
    applyFilters(selectedStatus, e.target.value);
  };

  if (loading) return <Typography>Loading submissions...</Typography>;
  if (error) return <Typography>{error}</Typography>;

  return (
    <Body>
      <Typography
        variant="h4"
        sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
      >
        {state.courseCode} Tutor Submissions for {state.assignmentName}
      </Typography>

      {/* Filter Section */}
      <Stack
        direction="row"
        spacing={2}
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap', // Allow wrapping to prevent overflow
          width: '100%', // Ensure it takes the full width
          marginBottom: '20px',
        }}
      >
        {/* Stats Section */}
        <Stack
          direction="row"
          spacing={1}
          sx={{
            flexWrap: 'wrap', // Wrap if screen is too small
            gap: '10px',
            paddingLeft: '70px', // Move stats slightly to the right
          }}
        >
          {[ 
            { label: 'Total Submissions', value: filteredSubmissions.length },
            { label: 'Pending Release', value: filteredSubmissions.filter((sub) => sub.Status === 'pending release').length },
            { label: 'No Submissions', value: filteredSubmissions.filter((sub) => sub.Status === 'no submission').length },
            { label: 'Submitted', value: filteredSubmissions.filter((sub) => sub.Status === 'submitted').length },
            { label: 'Marking', value: filteredSubmissions.filter((sub) => sub.Status === 'marking').length },
            { label: 'Feedback', value: filteredSubmissions.filter((sub) => sub.Status === 'feedback').length },
            { 
              label: 'Avg. Mark', 
              value: (() => {
                const allGrades = filteredSubmissions
                  .filter((sub) => sub.Grade !== null && !isNaN(sub.Grade))
                  .map((sub) => parseFloat(sub.Grade));
                const total = allGrades.reduce((acc, grade) => acc + grade, 0);
                return allGrades.length ? `${(total / allGrades.length).toFixed(2)}%` : 'N/A';
              })(),
            },
          ].map((stat, index) => (
            <Box
              key={index}
              sx={{
                backgroundColor: '#f9f9f9',
                border: '1px solid #ddd',
                borderRadius: '8px',
                padding: '5px 10px',
                textAlign: 'center',
                minWidth: '120px',
                maxWidth: '140px',
                boxShadow: '0px 2px 4px rgba(0,0,0,0.1)',
                flex: '0 0 auto',
              }}
            >
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 'bold',
                  fontSize: '12px',
                  color: '#333',
                }}
              >
                {stat.label}
              </Typography>
              <Typography
                variant="body1"
                sx={{
                  color: '#5C5C5C',
                  fontWeight: 'bold',
                  fontSize: '14px',
                  marginTop: '2px',
                }}
              >
                {stat.value}
              </Typography>
            </Box>
          ))}
        </Stack>

        {/* Filters Section */}
        <Stack
          direction="row"
          spacing={2}
          sx={{
            justifyContent: 'flex-end',
            alignItems: 'center',
            flexWrap: 'wrap', // Wrap if needed
            gap: '30px', // Add space between search and dropdown
            paddingRight: '100px'
          }}
        >
          {/* Search Bar */}
          <FormControl sx={{ minWidth: '200px' }}>
            <input
              type="text"
              placeholder="Search students"
              value={searchTerm}
              onChange={handleSearchTermChange}
              style={{
                height: '50px',
                borderRadius: '5px',
                border: '1px solid #ccc',
                padding: '0 10px',
                width: '100%',
                marginRight: '20px'
              }}
            />
          </FormControl>

          {/* Status Filter */}
          <FormControl sx={{ minWidth: '150px' }}>
            <InputLabel>Status</InputLabel>
            <Select value={selectedStatus} onChange={handleStatusFilterChange}>
              <MenuItem value="All">All Statuses</MenuItem>
              <MenuItem value="pending release">Pending Release</MenuItem>
              <MenuItem value="no submission">No Submission</MenuItem>
              <MenuItem value="submitted">Submitted</MenuItem>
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
        {filteredSubmissions.length === 0 ? (
          <Typography sx={{ textAlign: 'center', color: '#888' }}>
            No submissions found
          </Typography>
        ) : (
          filteredSubmissions.map((submission, index) => (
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
                    onClick={() => navigate(`/tutor/assignment/${assignmentID}/student/${submission.StudentID}/submission`, {state: {courseID: courseID, isAutoMarked: submission.Assignment.IsAutoMarked}})}
                  />
                </Box>
              </Box>
            </Box>
          ))
        )}
      </Box>

      <SubmitButton
        label="Back"
        sx={{ marginTop: '10px', marginBottom: '0px' }}
        onClick={() => navigate(-1)} // Go back to the previous page
      />
    </Body>
  );
};

export default TutorAssignmentSubmissions;
