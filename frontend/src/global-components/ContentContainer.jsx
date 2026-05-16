import React from 'react';
import Box from '@mui/material/Box';

const ContentContainer = ({ children }) => {
    return (
      <Box
        sx={{
            padding: '20px',               // Padding for content
            marginLeft: '280px',           // Space for the sidebar width (adjust if necessary)
            overflowY: 'auto',             // Ensure scrollable if content overflows
            marginBottom: '80px',          // Leave room for footer if needed
            boxSizing: 'border-box',
            marginTop: '100px',            // Space for the header
            width: 'calc(100% - 240px)',   // Full width minus the sidebar width
            height: 'calc(100vh - 130px)', // Full height minus the header height
            position: 'fixed',
        }}
      >
        {children}
      </Box>
    );
  };
  
  export default ContentContainer;