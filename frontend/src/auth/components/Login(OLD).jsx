import React from 'react';
import Box from '@mui/material/Box';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import SubmitButton from './SubmitButton';
import { styled } from '@mui/material';
import LoginIcon from '@mui/icons-material/Login';
import InfoIcon from '@mui/icons-material/Info';
import { useNavigate } from 'react-router-dom';
// import { postApiCall } from '../helpers/APICall';
// import { useNavigate } from 'react-router-dom';

const Body = styled(Box)({
  flexGrow: 1,
  display: 'flex',
  flexDirection: 'column',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '20px',
  marginBottom: '75px',
  '& .MuiTextField-root': {
    margin: '8px',
    width: '35ch',
  }
});

const Login = (props) => {
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const navigate = useNavigate();
  const handleLogin = () => {
    navigate('/courses');
  }

  const handleForgotPassword = () => {
    navigate('/forgotpassword');
  }
  
  return (
    <Body>
      <Typography
        variant="h4"
        sx={{ margin: '20px 0px 15px 0', fontWeight: 'bold', color: '#5C5C5C' }}
      >
        Login
      </Typography>
      <TextField
        required
        id="outlined-required"
        label="zID"
        value={email}
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
        autoComplete="off"
        onChange={(e) => setEmail(e.target.value)}
      />
      <TextField
        required
        id="outlined-password-input"
        label="Password"
        type="password"
        value={password}
        color="primary"
        sx={{ '& .MuiOutlinedInput-root': { borderRadius: '20px' } }}
        autoComplete="current-password"
        onChange={(e) => setPassword(e.target.value)}
      />
      <Box
        sx={{
          width: '360px',
          display: 'flex',
          justifyContent: 'space-between'
        }}> 
        <SubmitButton label="Forgot Password?" icon={<InfoIcon />} variant='text' onClick={handleForgotPassword} />
        <SubmitButton label="Login" icon={<LoginIcon />} onClick={handleLogin} />
      </Box>
     
    </Body>
  );
}

export default Login;
