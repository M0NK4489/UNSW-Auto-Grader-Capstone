import React, { useState, useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import { Box } from '@mui/material';
import { useUser } from './UserContext';
import Sidebar from './global-components/Sidebar';

const AppLayout = () => {
  const { user } = useUser();
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(() => {
    // Retrieve from localStorage, default to false if not set
    const storedState = localStorage.getItem('isSidebarCollapsed');
    return storedState === 'true'; // Convert to boolean
  });

  useEffect(() => {
    localStorage.setItem('isSidebarCollapsed', isSidebarCollapsed);
  }, [isSidebarCollapsed]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', overflow: 'hidden' }}>
      {/* Main Section with Sidebar and Content */}
      <Box sx={{ display: 'flex', flexGrow: 1, overflow: 'hidden', zIndex: '0', marginTop: '85px'}}>
        {/* Sidebar */}
        {user && (
          <Sidebar isSidebarCollapsed={isSidebarCollapsed} setIsSidebarCollapsed={setIsSidebarCollapsed} />
        )}
        

        {/* Main Content */}
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            transition: 'margin-left 0.3s',
            boxSizing: 'border-box',
            overflowY: 'auto',
            height: 'calc(100vh - 85px - 30px)', // Adjust height to fit between header and footer
            padding: '20px',
            '&::-webkit-scrollbar': { display: 'none' }, // Hide scrollbar for WebKit browsers
            msOverflowStyle: 'none', // Hide scrollbar for IE
            scrollbarWidth: 'none', // Hide scrollbar for Firefox
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </Box>
  );
};

export default AppLayout;
