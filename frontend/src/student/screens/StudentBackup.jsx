// dummy page
import React, { useEffect, useState } from 'react';
import Typography from '@mui/material/Typography';
import { Card, Box, Alert, Snackbar, MenuItem, Select} from '@mui/material';
import { useUser } from '../../UserContext';
import axios from 'axios';
const StudentContent = () => {
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [terms, setTerms] = useState([]);
  const [courses, setCourses] = useState([]);
  const [currentTerm, setCurrentTerm] = useState(null);

  const {user} = useUser();

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false)
  }

  const handleTermChange = (e) => {
    const selectedTermId = e.target.value;  // Get selected termId
    const selectedTerm = terms.find((term) => term.termId === selectedTermId);  // Find the selected term object
    setCurrentTerm(selectedTerm);  // Update the currentTerm state
    fetchCourses(selectedTerm.termId);  // Fetch courses for the selected term
  }

  const fetchCourses = async (termId) => {
    try {
      const coursesResponse = await axios.get(`http://localhost:8000/student/${termId}/courses`, {
        withCredentials: true
      });
      setCourses(coursesResponse.data)
    } catch (err) {
      console.error(err)
      setErrorMessage('Failed to fetch courses, contact course admin / IT desk');
      setOpenSnackbar(true);
    }
  }

  const sortTerms = (terms, currentTerm) => {
    const sortedTerms = terms.sort((a, b) => {
      const [yearA, termA] = a.termName.split('T');
      const [yearB, termB] = b.termName.split('T');
      return yearB - yearA || termB - termA;
    });

    if (currentTerm) {
      const activeTerm = sortedTerms.find((term) => term.termId === currentTerm.termId);
      if (activeTerm) {
        activeTerm.termName += " (Current)";
        sortedTerms.splice(sortedTerms.indexOf(activeTerm), 1);
        sortedTerms.unshift(activeTerm);
      }
    }

    return sortedTerms;
  };
  
 
useEffect(() => {
    const fetchTerms = async () => {
      try {
        const termsResponse = await axios.get('http://localhost:8000/student/terms', {
          withCredentials: true
        }); 
        setTerms(termsResponse.data)
        console.log(termsResponse.data)
        const currentTermResponse = await axios.get('http://localhost:8000/student/currentterm'); 
        setCurrentTerm(currentTermResponse.data)

        // fetchCourses(currentTermResponse.data.termId)

        // Sort terms and set them in state
        const sortedTerms = sortTerms(termsResponse.data, currentTermResponse.data);
        setTerms(sortedTerms);


      } catch (err) {
        console.error(err)
        setErrorMessage('Failed to fetch terms, contact course admin / IT desk');
        setOpenSnackbar(true);
      }
    }
    fetchTerms();
  }, []);

  return (
  <Box>
    <Box sx={{
      display:'flex',
      justifyContent: 'space-between'
    }}>
      <Typography variant="body_h1">Upcoming Assessments</Typography>
      <Select
        value = {currentTerm ? currentTerm.termId : ''}
        onChange={handleTermChange}>
      {terms.map (term => (
        <MenuItem key={term} value={term.termId}>
          {term.termName} 
        </MenuItem>

      ))}
      </Select>
    </Box>
    <Card sx={{
      display:'flex',
      flex:'2',
      minHeight:'300px',
      padding:'10px',
      margin:'10px'
    }}>
    </Card>
    <Typography variant="body_h1">
      Courses
    </Typography>
    <Box sx={{
      display: 'flex',
      flex: '1',
    }}>
    
    </Box>
    <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error">
          {errorMessage}
        </Alert>
      </Snackbar>
  </Box>
  )
};

export default StudentContent;