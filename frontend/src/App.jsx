import React from 'react';
import { ThemeProvider } from '@mui/material/styles';
import { BrowserRouter as Router } from 'react-router-dom';
import '@fontsource/inter'; 
import '@fontsource/outfit'; 
import Pages from './PageRouter'; // Import the PageRouter
import { UserProvider } from './UserContext'; // Import UserProvider
import { TermProvider } from './TermContext';
import { NotificationProvider } from './NotificationContext';
import theme from './global-components/theme';

function App () {
  return (
    <ThemeProvider theme={theme}>
      <Router>
        <UserProvider> {/* Wrap the app with UserProvider */}
          <TermProvider>
            <NotificationProvider>
              <Pages />
            </NotificationProvider>
          </TermProvider>
        </UserProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;
