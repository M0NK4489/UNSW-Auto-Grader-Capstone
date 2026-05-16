import { useState, useEffect } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { styled } from '@mui/material';
import { Card, CardContent, Grid } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useUser } from '../../UserContext';

const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  padding: '20px',
  marginBottom: '75px',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  },
});

const TutorDashboard = () => {
  const navigate = useNavigate();
  const [tutorClasses, setTutorClasses] = useState([]);
  const [currentClasses, setCurrentClasses] = useState([]);
  const [previousClasses, setPreviousClasses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { user } = useUser();
  const [currentTerm, setCurrentTerm] = useState('');

  const fetchClasses = async () => {
    try {
      const [returnedTerm, classesResponse] = await Promise.all([
        axios.get('http://localhost:8000/admin/terms/current'),
        axios.get(`http://localhost:8000/tutor/classes?tutorZid=${user.zid}`)
      ]);
      setCurrentTerm(returnedTerm.data[0][1]); // Store the current term name
      setTutorClasses(classesResponse.data);

      setCurrentClasses(classesResponse.data.filter((cls) => cls[4] === returnedTerm.data[0][1])); // Filter current term classes
      setPreviousClasses(classesResponse.data.filter((cls) => cls[4] !== returnedTerm.data[0][1])); // Filter past term classes

      setLoading(false);
    } catch (err) {
      console.error('Error fetching classes', err);
      setError('Failed to load classes');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  if (loading) return <Typography variant="h6">Loading classes...</Typography>;
  if (error) return <Typography variant="h6" color="error">{error}</Typography>;

  return (
    <Body>
      <Typography
        variant="h4"
        sx={{
          margin: '20px 0px 15px 0',
          fontWeight: 'bold',
          color: '#5C5C5C',
          textAlign: 'left',
        }}
      >
        Classes
      </Typography>

      {/* Current Classes Section */}
      <Box
        sx={{
          width: 'auto',
          borderRadius: '15px',
          padding: '40px',
          margin: '20px 20px',
          display: 'flex',
          maxWidth: '90%',
          border: '1px solid #ccc',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
        }}
      >
        <Typography variant="h5" sx={{ marginBottom: '20px', fontWeight: 'bold', color: '#5C5C5C' }}>
          Current Term Classes
        </Typography>
        <Grid container spacing={4} justifyContent="center" flexWrap="wrap">
          {currentClasses.map((cls, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid #ccc',
                  borderRadius: '15px',
                  boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                  cursor: 'pointer',
                  transition: 'transform 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
                onClick={() => {
                  navigate(`/tutor/class/${cls[0]}/assignments`, {
                    state: { tutorClasses: cls, className: cls[1], term: currentTerm }  // Pass class name and term
                  });
                }}
              >
                <CardContent>
                  <Typography variant="h6" component="div" gutterBottom>
                    {cls[1]}  {/* Class Name */}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {cls[2]}  {/* Course Code */}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {cls[3]}  {/* Course Name */}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {cls[4]}  {/* Term */}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>

      {/* Past Classes Section */}
      <Box
        sx={{
          width: 'auto',
          borderRadius: '15px',
          padding: '40px',
          margin: '20px 20px',
          display: 'flex',
          maxWidth: '90%',
          border: '1px solid #ccc',
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
        }}
      >
        <Typography variant="h5" sx={{ marginBottom: '20px', fontWeight: 'bold', color: '#5C5C5C' }}>
          Past Classes
        </Typography>
        <Grid container spacing={4} justifyContent="center" flexWrap="wrap">
          {previousClasses.map((cls, index) => (
            <Grid item xs={12} sm={6} md={4} key={index}>
              <Card
                sx={{
                  height: '100%',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  border: '1px solid #ccc',
                  borderRadius: '15px',
                  boxShadow: '0px 4px 12px rgba(0, 0, 0, 0.1)',
                  cursor: 'pointer',
                  transition: 'transform 0.3s ease',
                  '&:hover': {
                    transform: 'scale(1.05)',
                  },
                }}
                onClick={() => {
                  navigate(`/tutor/class/${cls[0]}/assignments`, {
                    state: { tutorClasses: cls, className: cls[1], term: currentTerm }  // Pass class name and term
                  });
                }}
              >
                <CardContent>
                  <Typography variant="h6" component="div" gutterBottom>
                    {cls[1]}  {/* Class Name */}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {cls[2]}  {/* Course Code */}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {cls[3]}  {/* Course Name */}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    {cls[4]}  {/* Term */}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      </Box>
    </Body>
  );
};

export default TutorDashboard;
