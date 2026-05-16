import { React, useState } from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SubmitButton from '../components/SubmitButton';
import { styled } from '@mui/material';
import { Alert, Snackbar } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import InfoIcon from '@mui/icons-material/Info';
import { useNavigate } from 'react-router-dom';
import FormContainer from '../../global-components/FormContainer';
//HTTP Request
import axios from 'axios';
//React-Hook-Form
import { useForm } from 'react-hook-form';
import { useUser } from '../../UserContext';

// import { postApiCall } from '../helpers/APICall';

/* React-hook-form
Declare = 
- const { register, handleSubmit } = useForm()

Form tags
- encapsulate the TextField, and other input such as Button with <form> (children) </form>
- in the <form> tag, pass the prop onSubmit={handleSubmit(handleFunction)}
  <form onSubmit={handleSubmit(handleLogin)}>

- add prop: {...register('zid', {required: 'zid is required'})}
  - this assigns the value to zid,
  - {required} : means it is required

Button:
- add prop: type="submit"

*/
const Login = (props) => {
  const { register, handleSubmit, formState: {errors} } = useForm()
  const navigate = useNavigate();
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const { setUser } = useUser();

  const handleCloseSnackbar = () => {
    setOpenSnackbar(false)
  }

  const handleLogin = async (data) => {
    try {
      // Send the login request to the backend
      const response = await axios.post('http://localhost:8000/login', data, {
        withCredentials: true // Ensure the token is stored in the HttpOnly cookie
      });
  
      // Define the user data from the response
      const userData = {
        isLoggedIn: true,
        role: response.data.role,         // User's main role (e.g., "SiteAdmin", "CourseAdmin", "Student")
        roles: response.data.roles,       // Array of roles, if the user has multiple roles
        email: response.data.email,       // User's email
        name: response.data.name,         // User's full name
        zid: response.data.zid,           // User's zID
        id: response.data.id,
        profilePicture: 'path/to/profilePic.png' // Placeholder for user profile picture
      };
  
      // Set the user data in the context so it's globally accessible
      setUser(userData);

      // Print the userData object to the console
      console.log('User data:', userData);
      const route = userData.role.toLowerCase().replace(/\s+/g, '');
  
      navigate(`/${route}/dashboard`);
  
    } catch (error) {
      // Handle login failure
      setErrorMessage('Login failed: Invalid credentials');
      setOpenSnackbar(true);
    }
  };
  

  const handleForgotPassword = () => {
    navigate('/forgotpassword');
  }
  
  return (
    <FormContainer>
      <Typography
        variant="h4"
        sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
      >
        Login
      </Typography>

      {/* Display the error message if it exists */}
      <form onSubmit={handleSubmit(handleLogin)} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column' }}>
          <TextField
            required
            name="zid"
            id="outlined-required"
            label="zID"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
            autoComplete="off"
            {...register('zid', {required: 'zid is required'})}
            error={!!errors.zid}
            helperText={errors.zid ? errors.zid.message : ''}
          />
          <TextField
            required
            name="password"
            id="outlined-password-input"
            label="Password"
            type="password"
            color="primary"
            sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
            autoComplete="current-password"
            {...register('password', {required: 'Password is required'})}
            error={!!errors.password}
            helperText={errors.password ? errors.password.message : ''}
          />
        </Box>
      <Box
        sx={{
          width: '360px',
          display: 'flex',
          justifyContent: 'space-between'
        }}> 
        <SubmitButton label="Forgot Password?" icon={<InfoIcon />} variant='text' onClick={handleForgotPassword} />
        <SubmitButton label="Login" icon={<LoginIcon />} type="submit" />
      </Box>
      </form>
      <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error">
          {errorMessage}
        </Alert>
      </Snackbar>
    </FormContainer>
  );
}

export default Login;
