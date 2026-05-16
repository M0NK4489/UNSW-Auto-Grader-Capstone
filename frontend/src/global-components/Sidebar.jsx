import React, { useState, useEffect } from 'react';
import {
  Box, List, ListItem, ListItemButton, ListItemIcon, ListItemText, Divider, Typography,
  Button, Tooltip, Collapse, Menu, MenuItem, IconButton, Drawer
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  Assignment as AssignmentIcon,
  AccountCircle as AccountCircleIcon,
  Settings as SettingsIcon,
  ExpandLess as ExpandLessIcon,
  ExpandMore as ExpandMoreIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
} from '@mui/icons-material';

import SupervisorAccountOutlinedIcon from '@mui/icons-material/SupervisorAccountOutlined';
import { useNavigate } from 'react-router-dom';
import { useUser } from '../UserContext';
import axios from 'axios';

const Sidebar = ({ isSidebarCollapsed, setIsSidebarCollapsed }) => {
  const { user, setUser } = useUser();
  const navigate = useNavigate();
  const [openDropdown, setOpenDropdown] = useState(false);
  const [openCurrentDropdown, setOpenCurrentDropdown] = useState(false);
  const [openUpcomingDropdown, setOpenUpcomingDropdown] = useState(false);
  const [currentTerm, setCurrentTerm] = useState('');
  const [courseAdminCourses, setCourseAdminCourses] = useState([]);
  const [tutorClasses, setTutorClasses] = useState([]);
  const [studentCourses, setStudentCourses] = useState([]);
  const [currentCourses, setCurrentCourses] = useState([]);
  const [upcomingCourses, setUpcomingCourses] = useState([]);
  const [anchorEl, setAnchorEl] = useState(null);
  const isMenuOpen = Boolean(anchorEl);
  const showText = !isSidebarCollapsed;
  const drawerWidth = isSidebarCollapsed ? 60 : 240;


  // Toggle sidebar collapse
  const handleToggleSidebar = () => {
    setIsSidebarCollapsed(!isSidebarCollapsed);
  };

  // Handle role switch menu
  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleRoleSwitch = (newRole) => {
    setUser({ ...user, role: newRole });
    handleMenuClose();
    navigate(`/${newRole.toLowerCase().replace(/\s+/g, '')}/dashboard`);
  };

  // Dropdown handlers
  const handleDropDown = () => {
    setOpenDropdown(!openDropdown);
  };

  const handleCurrentDropdown = () => {
    setOpenCurrentDropdown(!openCurrentDropdown);
  };

  const handleUpcomingDropdown = () => {
    setOpenUpcomingDropdown(!openUpcomingDropdown);
  };

  // Fetch data based on the user role
  useEffect(() => {
    if (!user) return;
    const fetchSiteAdminData = async () => {
      try {
        const [currentCoursesResponse, upComingCoursesResponse] = await Promise.all([
          axios.get('http://localhost:8000/admin/current/courses'),
          axios.get(`http://localhost:8000/admin/upcoming/courses`),
        ]);
        setCurrentCourses(currentCoursesResponse.data);
        setUpcomingCourses(upComingCoursesResponse.data);
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };

    const fetchCourseAdminData = async () => {
      try {
        const [returnedTerm, courses] = await Promise.all([
          axios.get('http://localhost:8000/admin/terms/current'),
          axios.get(
            `http://localhost:8000/courseadmin/courses_by_course_admin?courseAdminZid=${user.zid}`
          ),
        ]);

        setCurrentTerm(returnedTerm.data[0][1]);
        const currentCoursesList = courses.data.filter(
          (course) => course[3] === returnedTerm.data[0][1]
        );

        setCourseAdminCourses(currentCoursesList);
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };

    const fetchTutorData = async () => {
      try {
        const [returnedTerm, classesResponse] = await Promise.all([
          axios.get('http://localhost:8000/admin/terms/current'),
          axios.get(`http://localhost:8000/tutor/classes?tutorZid=${user.zid}`),
        ]);

        setCurrentTerm(returnedTerm.data[0][1]);
        const currentClassList = classesResponse.data.filter(
          (cls) => cls[4] === returnedTerm.data[0][1]
        );
        setTutorClasses(currentClassList);
      } catch (err) {
        console.error('Error fetching tutor classes:', err);
      }
    };

    const fetchStudentData = async () => {
      try {
        const [returnedTerm, courses] = await Promise.all([
          axios.get('http://localhost:8000/admin/terms/current'),
          axios.get(`http://localhost:8000/student/courses_by_student?studentZID=${user.zid}`),
        ]);

        setCurrentTerm(returnedTerm.data[0][1]);
        const currentCoursesList = courses.data.filter(
          (course) => course.termName === returnedTerm.data[0][1]
        );
        setStudentCourses(currentCoursesList);
      } catch (err) {
        console.error('Error fetching courses:', err);
      }
    };

    // Fetch data based on the user's role
    if (user.role === 'Course Admin') {
      fetchCourseAdminData();
    } else if (user.role === 'Tutor') {
      fetchTutorData();
    } else if (user.role === 'Student') {
      fetchStudentData();
    } else if (user.role === 'Site Admin') {
      fetchSiteAdminData();
    }
  }, [user?.role, user?.zid]);


  // Render list items based on user role
// Inside your Sidebar component
  const renderListItems = () => {
  // Define a fixed height for ListItemButton
  const listItemButtonHeight = 48;

  switch (user.role) {
    case 'Site Admin':
      return (
        <>
          {/* Dashboard */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Dashboard' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/siteadmin/dashboard')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <DashboardIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Dashboard" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Courses */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Courses' : ''} placement="right">
              <ListItemButton
                onClick={handleDropDown}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AssignmentIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Courses" sx={{ opacity: showText ? 1 : 0 }} />
                )}
                {showText &&
                  (openDropdown ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Courses Dropdown */}
          {showText && (
            <Collapse in={openDropdown} timeout="auto" unmountOnExit>
              {/* Current Courses */}
              <ListItem disablePadding>
                <ListItemButton
                  onClick={handleCurrentDropdown}
                  sx={{
                    pl: 4,
                    minHeight: listItemButtonHeight,
                  }}
                >
                  <ListItemText primary="Current Courses" />
                  {openCurrentDropdown ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </ListItemButton>
              </ListItem>

              <Collapse in={openCurrentDropdown} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {currentCourses.map((course) => (
                    <ListItemButton
                      key={course[0]}
                      sx={{
                        pl: 6,
                        minHeight: listItemButtonHeight,
                      }}
                      onClick={() => navigate(`/siteadmin/editcourse/${course[0]}`)}
                    >
                      <ListItemText
                        primary={`${course[1]}-${course[3]}`}
                        primaryTypographyProps={{
                          sx: { fontSize: '0.935rem', color: 'rgba(0,0,0,0.6)' },
                        }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>

              {/* Upcoming Courses */}
              <ListItem disablePadding>
                <ListItemButton
                  onClick={handleUpcomingDropdown}
                  sx={{
                    pl: 4,
                    minHeight: listItemButtonHeight,
                  }}
                >
                  <ListItemText primary="Upcoming Courses" />
                  {openUpcomingDropdown ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                </ListItemButton>
              </ListItem>

              <Collapse in={openUpcomingDropdown} timeout="auto" unmountOnExit>
                <List component="div" disablePadding>
                  {upcomingCourses.map((course) => (
                    <ListItemButton
                      key={course[0]}
                      sx={{
                        pl: 6,
                        minHeight: listItemButtonHeight,
                      }}
                      onClick={() => navigate(`/siteadmin/editcourse/${course[0]}`)}
                    >
                      <ListItemText
                        primary={`${course[1]}-${course[3]}`}
                        primaryTypographyProps={{
                          sx: { fontSize: '0.935rem', color: 'rgba(0,0,0,0.6)' },
                        }}
                      />
                    </ListItemButton>
                  ))}
                </List>
              </Collapse>
            </Collapse>
          )}

          {/* Profile */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Profile' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/userprofile')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AccountCircleIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Profile" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Settings */}
          {/* <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Settings' : ''} placement="right">
              <ListItemButton
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <SettingsIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Settings" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem> */}
        </>
      );

    case 'Course Admin':
      return (
        <>
          {/* Dashboard */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Dashboard' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/courseadmin/dashboard')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <DashboardIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Dashboard" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Current Courses */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Courses' : ''} placement="right">
              <ListItemButton
                onClick={handleDropDown}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AssignmentIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Courses" sx={{ opacity: showText ? 1 : 0 }} />
                )}
                {showText &&
                  (openDropdown ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Courses Dropdown */}
          {showText && (
            <Collapse in={openDropdown} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {courseAdminCourses.map((course) => (
                  <ListItemButton
                    key={course[0]}
                    sx={{
                      pl: 4,
                      minHeight: listItemButtonHeight,
                    }}
                    onClick={() =>
                      navigate(`/courseadmin/course/${currentTerm}/${course[1]}`, {
                        state: { course },
                      })
                    }
                  >
                    <ListItemText
                      primary={course[2]}
                      primaryTypographyProps={{
                        sx: { fontSize: '0.935rem', color: 'rgba(0,0,0,0.6)' },
                      }}
                    />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          )}

          {/* Profile */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Profile' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/userprofile')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AccountCircleIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Profile" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Settings */}
          {/* <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Settings' : ''} placement="right">
              <ListItemButton
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <SettingsIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Settings" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem> */}
        </>
      );

    case 'Tutor':
      return (
        <>
          {/* Dashboard */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Dashboard' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/tutor/dashboard')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <DashboardIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Dashboard" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Current Classes */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Classes' : ''} placement="right">
              <ListItemButton
                onClick={handleDropDown}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AssignmentIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Classes" sx={{ opacity: showText ? 1 : 0 }} />
                )}
                {showText &&
                  (openDropdown ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Classes Dropdown */}
          {showText && (
            <Collapse in={openDropdown} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {tutorClasses.map((cls, index) => (
                  <ListItemButton
                    key={index}
                    sx={{
                      pl: 4,
                      minHeight: listItemButtonHeight,
                    }}
                    onClick={() =>
                      navigate(`/tutor/class/${cls[0]}/assignments`, {
                        state: { cls },
                      })
                    }
                  >
                    <ListItemText
                      primary={`${cls[2]} - ${cls[1]}`}
                      primaryTypographyProps={{
                        sx: { fontSize: '0.935rem', color: 'rgba(0,0,0,0.6)' },
                      }}
                    />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          )}

          {/* Profile */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Profile' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/userprofile')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AccountCircleIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Profile" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Settings */}
          {/* <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Settings' : ''} placement="right">
              <ListItemButton
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <SettingsIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Settings" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem> */}
        </>
      );

    case 'Student':
      return (
        <>
          {/* Dashboard */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Dashboard' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/student/dashboard')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <DashboardIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Dashboard" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Current Courses */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Courses' : ''} placement="right">
              <ListItemButton
                onClick={handleDropDown}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AssignmentIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Courses" sx={{ opacity: showText ? 1 : 0 }} />
                )}
                {showText &&
                  (openDropdown ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Courses Dropdown */}
          {showText && (
            <Collapse in={openDropdown} timeout="auto" unmountOnExit>
              <List component="div" disablePadding>
                {studentCourses.map((course, index) => (
                  <ListItemButton
                    key={index}
                    sx={{
                      pl: 4,
                      minHeight: listItemButtonHeight,
                    }}
                    onClick={() =>
                      navigate(`/student/course/${course.courseId}/assignments`, {
                        state: { course },
                      })
                    }
                  >
                    <ListItemText
                      primary={course.courseNumber}
                      primaryTypographyProps={{
                        sx: { fontSize: '0.935rem', color: 'rgba(0,0,0,0.6)' },
                      }}
                    />
                  </ListItemButton>
                ))}
              </List>
            </Collapse>
          )}

          {/* Profile */}
          <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Profile' : ''} placement="right">
              <ListItemButton
                onClick={() => navigate('/userprofile')}
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <AccountCircleIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Profile" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem>

          {/* Settings */}
          {/* <ListItem disablePadding>
            <Tooltip title={isSidebarCollapsed ? 'Settings' : ''} placement="right">
              <ListItemButton
                sx={{
                  minHeight: listItemButtonHeight,
                  justifyContent: isSidebarCollapsed ? 'center' : 'flex-start',
                  px: 2.5,
                }}
              >
                <ListItemIcon
                  sx={{
                    minWidth: 0,
                    mr: isSidebarCollapsed ? 'auto' : 2,
                    justifyContent: 'center',
                  }}
                >
                  <SettingsIcon />
                </ListItemIcon>
                {showText && (
                  <ListItemText primary="Settings" sx={{ opacity: showText ? 1 : 0 }} />
                )}
              </ListItemButton>
            </Tooltip>
          </ListItem> */}
        </>
      );

    default:
      return null;
  }
};

if (!user) {
  return null; // Don't render the Sidebar if the user is not logged in
}

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: drawerWidth,
        flexShrink: 0,
        transition: 'width 0.3s',
        '& .MuiDrawer-paper': {
          width: drawerWidth,
          boxSizing: 'border-box',
          bgcolor: '#f4f4f4',
          overflowX: 'hidden',
          height: 'calc(100vh - 110px)',
          top: '85px',
          bottom: '30px',
          transition: 'width 0.3s',
        },
      }}
    >
      {/* Sidebar Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: showText ? 'space-between' : 'center',
          padding: '8px',
        }}
      >
        {showText && (
          <Typography variant="body2" component="div" sx={{ color: '#848484', ml:'10px', fontSize:'18px'}}>
            Pages
          </Typography>
        )}
        <IconButton onClick={handleToggleSidebar}>
          {isSidebarCollapsed ? <ChevronRightIcon /> : <ChevronLeftIcon />}
        </IconButton>
      </Box>

      <Divider />

      {/* Sidebar Content */}
      <List sx={{ flexGrow: 1, overflowY: 'auto' }}>{renderListItems()}</List>

      <Divider />

      {/* Switch Role Button */}
      {user.roles &&
        Object.keys(user.roles).filter((role) => user.roles[role]).length >= 1 && (
          <Box sx={{ padding: 2, display: 'flex', justifyContent: 'center' }}>
            {showText ? (
              <Button
                variant="outlined"
                sx={{
                  fontWeight: 'bold',
                  color: '#25251e',
                  borderColor: '#25251e',
                  width: '100%',
                  whiteSpace: 'nowrap',
                }}
                onClick={handleMenuOpen}
              >
                Switch Role
              </Button>
            ) : (
              <IconButton onClick={handleMenuOpen}>
                <SupervisorAccountOutlinedIcon />
              </IconButton>
            )}
            <Menu anchorEl={anchorEl} open={isMenuOpen} onClose={handleMenuClose}>
              {Object.keys(user.roles)
                .filter((role) => user.roles[role])
                .map((role) => (
                  <MenuItem
                    key={role}
                    onClick={() => handleRoleSwitch(role)}
                    disabled={role === user.role}
                  >
                    {role}
                  </MenuItem>
                ))}
            </Menu>
          </Box>
        )}
    </Drawer>
  );
};

export default Sidebar;