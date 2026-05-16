import { React, useState } from 'react';
import Box from '@mui/material/Box';
import { useUser } from '../UserContext'
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Chip'; 
import Fab from '@mui/material/Fab';
import EditIcon from '@mui/icons-material/Edit';
import Card from '@mui/material/Card';
import CardContent from '@mui/material/CardContent';
import PersonIcon from '@mui/icons-material/Person';
import Typography from '@mui/material/Typography';

const UserProfile = () => {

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
        return '#333333'; // Default color
    }
  };

  const { user, updateProfilePicture}  = useUser();
  // Convert user.roles (an object of arrays) to array[key, value] pairs with Object.entries */}
  const rolesArray = user.roles ?
  Object.entries(user.roles).filter(([roleName, hasRole]) => hasRole) : [];

  const handleFileChange = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateProfilePicture(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
<Box
  sx={{
    display: 'flex',
    justifyContent: 'center',
    height: '80vh', // Center vertically in viewport
    flexDirection: 'column',
    alignItems: 'center',
    margin: 'auto'
  }}
>
  <Card
    sx={{
      width: '500px',
      height: '600px',
      borderRadius: '30px',
      margin: 'auto'
    }}
  >
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        margin: '50px',
      }}
    >
      <Box
        sx={{
          display: 'flex',
          flexDirection:'row',
          alignItems: 'center',
          justifyContent: 'center',
          margin: '50px',
          position: 'relative', // Needed for positioning the Fab
        }}
      >
        <Avatar
          sx={{ width: 180, height: 180, fontSize: 72 }}
          alt="User Profile"
          src={user.profilePicture || '/broken-image.jpg'}
        >
          <PersonIcon sx={{ fontSize: 90}}/>
        </Avatar>

        {/* Adjusted Fab for proper positioning */}
        <Fab
          color="primary"
          sx={{
            position: 'absolute',
            bottom: '-10px',  // Position just outside bottom of avatar
            right: '45px',   // Position just outside right of avatar
          }}
          component="label"
        >
          <EditIcon />
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            style={{ display: 'none' }} // Hidden input for file selection
          />
        </Fab>
      </Box>

      <CardContent>
        <Box sx={{ padding: '25px 0 0 0 '}}>
          <Box sx={{ display: 'flex', mb: '10px', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography gutterBottom variant="body2" component="div">
              Name
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              {user.name}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', mb: '10px', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography gutterBottom variant="body2" component="div">
              zID
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              {user.zid}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', mb: '10px', flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography gutterBottom variant="body2" component="div">
              Email
            </Typography>
            <Typography variant="body1" sx={{ color: 'text.secondary' }}>
              {user.email}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', mb: '10px', flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography gutterBottom variant="body2" component="div">
              Role(s)
            </Typography>
            {/* Convert user.roles (an object of arrays) to array[key, value] pairs with Object.entries */}
            {rolesArray.length > 0 ? (
              rolesArray.map(([roleName]) => (
                <Badge
                  key={roleName}
                  label={roleName}
                  sx={{
                    backgroundColor: getRoleColor(roleName),
                    color: '#fff',
                    marginLeft: '20px',
                    fontFamily: 'Outfit',
                    fontWeight: 500,
                    zIndex: '1',
                  }}
                />
              ))
            ) : (
              <Typography
                variant="body2"
                sx={{ color: 'text.secondary', marginLeft: '20px' }}
              >
                No roles assigned
              </Typography>
            )}
          </Box>
        </Box>
      </CardContent>
    </Box>
  </Card>
</Box>

  )
}

export default UserProfile