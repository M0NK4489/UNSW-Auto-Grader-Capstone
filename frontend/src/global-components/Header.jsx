// Header.js
import { React, useState } from 'react';
import AppBar from '@mui/material/AppBar';
import Box from '@mui/material/Box';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import Badge from '@mui/material/Chip'; // For the "Site Admin" badge
import logo from './images/unsw_logo.png';
import pattern from './images/unsw_pattern.png';
import { useNavigate, useLocation } from 'react-router-dom';
import { useUser } from '../UserContext'; // Import the user context
import { useTerm } from '../TermContext';
import { FormControl, InputLabel, Snackbar, Alert, Select } from '@mui/material';
import { Tooltip, Card, Avatar, IconButton, Menu, Divider, ListItemIcon, ListItemText, MenuItem } from '@mui/material';
import PersonIcon from '@mui/icons-material/Person';
import Settings from '@mui/icons-material/Settings';
import Logout from '@mui/icons-material/Logout';
import OnlineIcon from './OnlineIcon';
import axios from 'axios'

const Header = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, setUser } = useUser(); // Access the user from the context
  const { terms, selectedTerm, setSelectedTerm, currentTerm } = useTerm();
  const [anchorEl, setAnchorEl] = useState(null);
  const open = Boolean(anchorEl);
  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const getRoleColor = (role) => {
    switch (role) {
      case 'Site Admin':
        return '#f44336';
      case 'Course Admin':
        return '#43a047';
      case 'Tutor':
        return '#9c32a5';
      case 'Student':
        return '#00acc1';
      default:
        return '#333333';
    }
  };

  const handleTermChange = (e) => {
    const selectedTermId = Number(e.target.value);
    setSelectedTerm(selectedTermId);
  };
  
  const handleClickAvatar = (event) => {
    setAnchorEl(event.currentTarget);
  };
  const handleCloseAvatar = () => {
    setAnchorEl(null);
  };
  const handleReturnHome = () => {
    navigate('/');
  };

  const handleLogout = async () => {
    try {
      const response = await axios.post('http://localhost:8000/logout', {}, {
        withCredentials: true // This ensures the cookie is sent with the request
      });
      
      setUser(null);

      localStorage.removeItem('user');
      localStorage.removeItem('token')
      localStorage.removeItem('isSidebarCollapsed')
      
      setErrorMessage('Logout successful');
      setOpenSnackbar(true);
  
      navigate('/login');
    } catch (err) {
      console.error(err);
      setErrorMessage('Logout failed');
      setOpenSnackbar(true);
    }
  }

  const handleOpenProfile = () => {
    navigate('/userprofile')
  }


  // Dynamic page-specific title based on the current path
  // Regex compatible to hande number or alphanumeric segments 
  const getPageTitle = () => {
    switch (location.pathname) {
      case '/courseadmin/dashboard':
        return 'Course Admin Dashboard';
      case '/tutor/dashboard':
        return 'Tutor Dashboard';
      case '/student/dashboard':
        return 'Student Dashboard';
      case '/siteadmin/dashboard':
        return 'Site Admin Dashboard';
      // Handling Dynamic Segments (Numbers)
      default:
        // Regex checks for pages with dynamic paths
        if (/^\/student\/course\/\d+\/\d+\/submit$/.test(location.pathname)) {
          return 'Submission Page';
        } else if (/^\/student\/course\/\d+\/\d+\/marks$/.test(location.pathname)) {
          return 'Marks Page';
        } else if (/^\/student\/course\/\d+\/\d+\/autotests$/.test(location.pathname)) {
          return 'Autotests Page';
        }

        return '';
    }
  };
  
  return (
    <Box sx={{ width: '100%', zIndex: '1000', position: 'fixed' }}>
      <AppBar
        sx={{
          boxShadow: '3',
          backgroundColor: '#ffdc03',
          height: '85px',
          overflow: 'hidden',
        }}
      >
        <Toolbar sx={{ display: 'flex', justifyContent: 'space-between' }}>
          {/* Left Container */}
          <Box sx={{ display: 'flex', alignItems: 'center' }}>
            {/* UNSW logo */}
            <Box
              component="img"
              src={logo}
              sx={{
                height: '70px',
                width: 'auto',
                marginRight: '20px',
                cursor: 'pointer',
                zIndex: '1',
              }}
              onClick={handleReturnHome}
            />
  
            {/* "Igive" Text */}
            <Typography
              variant="h2"
              component="div"
              onClick={handleReturnHome}
              sx={{
                color: 'white',
                padding: '20px',
                fontFamily: 'Outfit',
                fontWeight: 700,
                cursor: 'pointer',
                zIndex: '1',
              }}
            >
              igive
            </Typography>
  
            {/* Dynamic Page Title */}
            <Typography
              variant="h4"
              component="div"
              sx={{
                color: '#333',
                fontFamily: 'Outfit',
                fontSize: 22,
                fontWeight: 600,
                marginLeft: '0px',
                padding: '20px',
                zIndex: '1',
              }}
            >
              {getPageTitle()}
            </Typography>
          </Box>
  
          {/* Right Container */}
          {user?.isLoggedIn && (
            <Box sx={{ display: 'flex', alignItems: 'center', gap:'20px' }}>
              {/* "Site Admin" Badge */}
              {user.role && (
                <Badge
                  label={user.role}
                  sx={{
                    backgroundColor: getRoleColor(user.role),
                    color: '#fff',
                    marginLeft: '20px',
                    fontFamily: 'Outfit',
                    fontWeight: 500,
                    zIndex: '1',
                  }}
                />
              )}

              {/* {terms.length > 0 && (
              <Box>
                <FormControl sx={{ margin: '20px 0' }}>
                  <InputLabel id="term-select-label" sx={{zIndex: '2'}}>Select Term</InputLabel>
                  <Select
                    onChange={handleTermChange}
                    labelId="term-select-label"
                    id="term-select"
                    value={selectedTerm}
                    label="Select the term"
                    size="small"
                    sx={{ borderRadius: '20px', fontSize: 'small', fontWeight:'bold', backgroundColor:'white', zIndex: '1' }}
                  >
                    {terms.map((term) => (
                      <MenuItem key={term.termId} value={term.termId} sx={{ fontSize: 'small', fontWeight:'bold', }}>
                        {term.termName} {term.termId === currentTerm?.termId && (
                          <Typography variant="caption" color="primary" sx={{ marginLeft: '5px' }}>
                            (Current)
                          </Typography>
                        )}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>
              )} */}

              {/* User Email */}
              {user.email && (
                <Box sx={{
                  zIndex: '1',
                  width: 'auto',
                  height: 'auto',
                  backgroundColor: 'rgba(255, 255, 255, 0.95)',
                  borderColor: '#ffdc03',
                  borderWidth: '1px',
                  borderRadius: '20px',
                  borderStyle: 'solid',
                }}>
                  <Typography
                    variant="body1"
                    component="div"
                    sx={{
                      color: '#333',
                      fontFamily: 'Outfit',
                      fontWeight: '200',
                      
                      padding: '5px 15px',
                      zIndex: '2',
                    }}
                  >
                    {user.email}
                  </Typography>
                </Box>
              )}
  
              {/* Profile Picture and Menu */}
              <OnlineIcon
                overlap="circular"
                anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
                variant="dot"
              >
                <Tooltip title="Account">
                  <IconButton
                    type="profile"
                    onClick={handleClickAvatar}
                    size="small"
                    sx={{ zIndex: '1' }}
                    aria-controls={open ? 'account-menu' : undefined}
                    aria-haspopup="true"
                    aria-expanded={open ? 'true' : undefined}
                  >
                    <Avatar
                      src={user.profilePicture || '/broken-image.jpg'}
                      sx={{ width: 32, height: 32, zIndex: '1' }}
                    >
                      <PersonIcon/>
                    </Avatar>
                  </IconButton>
                </Tooltip>
              </OnlineIcon>
  
              {/* Account Menu */}
              <Menu
                anchorEl={anchorEl}
                id="account-menu"
                open={open}
                onClose={handleCloseAvatar}
                onClick={handleCloseAvatar}
                transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                sx={{
                  '& .MuiPaper-root': {
                    width: 200,
                    mt: 1.5,
                    overflow: 'visible',
                    filter: 'drop-shadow(0px 2px 8px rgba(0,0,0,0.32))',
                    '&::before': {
                      content: '""',
                      display: 'block',
                      position: 'absolute',
                      top: 0,
                      right: 14,
                      width: 10,
                      height: 10,
                      bgcolor: 'background.paper',
                      transform: 'translateY(-50%) rotate(45deg)',
                      zIndex: 0,
                    },
                  },
                }}
              >
                <MenuItem onClick={handleOpenProfile}>
                  <ListItemIcon>
                    <Avatar
                      sx={{ width: 24, height: 24 }}
                      src={user.profilePicture || undefined}
                    >
                      {!user.profilePicture && <PersonIcon fontSize="small" />}
                    </Avatar>
                  </ListItemIcon>
                  <ListItemText primary="Profile" />
                </MenuItem>
                <Divider />
                <MenuItem onClick={handleCloseAvatar}>
                  <ListItemIcon>
                    <Settings fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Settings"
                    primaryTypographyProps={{ variant: 'body1' }}
                  />
                </MenuItem>
                <MenuItem onClick={handleLogout}>
                  <ListItemIcon>
                    <Logout fontSize="small" />
                  </ListItemIcon>
                  <ListItemText
                    primary="Logout"
                    primaryTypographyProps={{ variant: 'body1' }}
                  />
                </MenuItem>
              </Menu>
            </Box>
          )}

        {/* Right Decoration Pattern */}
        <Box
          component="img"
          src={pattern}
          sx={{
            height: { xs: '200px', sm: '200px', md: '200px' },
            transform: 'rotate(15deg)',
            position: 'absolute',
            right: { xs: '-10px', sm: '-15px', md: '-5px' },
            top: '10',
            objectFit: 'cover',
            overflow: 'hidden',
          }}
        />
        </Toolbar>
      </AppBar>
    </Box>
  );
  
};

export default Header;


// Position changed from fixed (default)-> static 
// (important or else the appbar would not take up space)

// over