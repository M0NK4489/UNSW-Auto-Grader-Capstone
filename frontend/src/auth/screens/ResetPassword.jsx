import React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SubmitButton from '../components/SubmitButton';
import FormContainer from '../../global-components/FormContainer';
import axios from 'axios';
import { useNavigate, useLocation } from 'react-router-dom';
import { useNotification } from '../../NotificationContext';

const ResetPassword = (props) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showNotification } = useNotification();
  const [newPassword, setNewPassword] = React.useState('');
  const [reEnterPassword, setReEnterPassword] = React.useState('');

  // Handle the resetting of password
  const handleSetPassword = async ()  => {
    const email = location.state?.email; 
    if (newPassword === '' || reEnterPassword === '') {
      showNotification(`Please input both password fields`, 'error')
    } else if (newPassword === reEnterPassword) {
      // Reset the password in role tables for the particular email
      await axios.post('http://localhost:8000/reset-password', { email: email, password: newPassword });
      showNotification(`Password reset successfully. Please try logging in.`, 'success')
      navigate('/')
    } else {
      showNotification(`Passwords do not match. Please try again.`, 'error')
    }
  }

  return (
    <FormContainer>
    <Typography
      variant="h4"
      sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
    >
      Enter new password:
    </Typography>
    <TextField
      required
      label="New Password"
      type="password"
      value={newPassword}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
      autoComplete="off"
      onChange={(e) => setNewPassword(e.target.value)}
    />
    <TextField
      required
      label="Re-enter Password"
      type="password"
      value={reEnterPassword}
      sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
      autoComplete="off"
      onChange={(e) => setReEnterPassword(e.target.value)}
    />
    <Box
      sx={{
        width: '360px',
        display: 'flex',
        justifyContent: 'center',
      }}> 
      <SubmitButton label="Set Password" onClick={handleSetPassword} />
    </Box>
  </FormContainer>
  );
}
export default ResetPassword;