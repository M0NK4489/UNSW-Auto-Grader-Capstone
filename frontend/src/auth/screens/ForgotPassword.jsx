import React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SubmitButton from '../components/SubmitButton';
import KeyIcon from '@mui/icons-material/Key';
import FormContainer from '../../global-components/FormContainer';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { useNotification } from '../../NotificationContext';

const ForgotPassword = (props) => {
  const navigate = useNavigate();
  const { showNotification } = useNotification();
  const [email, setEmail] = React.useState('');
  const [isResetClicked, setIsResetClicked] = React.useState(false);
  const [resetCode, setResetCode] = React.useState('');

  // Handles reset code sending
  const handleResetPassword = async () => {
    //Checks for valid email format
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (email === '' || regex.test(email) === false) {
      showNotification("Please enter a valid email address.", "error");
    } else {
      try {
        // Send a request to send password reset code to a valid email
        await axios.post('http://localhost:8000/password-reset', { email: email });

        // Show reset code form
        setIsResetClicked(true);
      } catch (error) {
        console.log(error)
      }
      showNotification("A reset code has been sent to your email address ( if an associated account exists).", "success");
    }
  }

  // Handles navigation to page for password change
  const handleAllowReset = async ()  => {
    // Send a request to check if the email and code exists and matches
    const response = await axios.get('http://localhost:8000/check-password-reset-code', {
      params: { email: email, code: resetCode }
    });
    if (response.data === true) {
      //navigate to the password reset page if they put in the correct matching code
      navigate('/resetpassword', { state: { email: email } })
    } else {
      showNotification(`Incorrect reset code: Please ensure the code used is from the most recently sent email`, 'error');
    }
  }
  
  return (
    <FormContainer>
      <Typography
        variant="h4"
        sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
      >
        Reset Password
      </Typography>
      <TextField
        required
        id="outlined-required"
        label="E-mail"
        value={email}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
        autoComplete="off"
        onChange={(e) => setEmail(e.target.value)}
      />
      <Box
        sx={{
          width: '360px',
          display: 'flex',
          justifyContent: 'center',
        }}> 
        <SubmitButton label="Send Recovery Code" icon={<KeyIcon />} onClick={handleResetPassword} />
      </Box>
      {isResetClicked && (
        <><TextField
          required
          id='reset-code'
          label="Reset Code"
          value={resetCode}
          sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
          autoComplete="off"
          onChange={(e) => setResetCode(e.target.value)} /><Box
            sx={{
              width: '360px',
              display: 'flex',
              justifyContent: 'center',
            }}>
            <SubmitButton label="Enter Code" icon={<KeyIcon />} onClick={handleAllowReset} />
          </Box></>
       )}
       <SubmitButton label="Back" onClick={() => navigate(-1)} />
    </FormContainer>
  );
}

export default ForgotPassword;