import { Routes, Route, useLocation, useNavigate, Navigate } from 'react-router-dom';
import AppLayout from './AppLayout';
import Login from './auth/screens/Login';
import ForgotPassword from './auth/screens/ForgotPassword';
import ResetPassword from './auth/screens/ResetPassword';
import Courses from './course-admin/screens/CourseAdminDashboard';
import EditCourse from './site-admin/screens/EditCourse'
import DashboardSiteAdmin from './site-admin/screens/DashboardSiteAdmin';
import TutorDashboard from './tutor/screens/TutorDashboard';
import StudentDashboard from './student/screens/StudentDashboard'
import Course from './course-admin/screens/Course';
import { useEffect } from 'react';
import { useUser } from './UserContext';
import Header from './global-components/Header';
import Footer from './global-components/Footer';
import AppContainer from './global-components/AppContainer';
import ProtectedRoute from './auth/components/ProtectedRoute';
import TutorAssignments from './tutor/screens/TutorAssignments';
import TutorAssignmentSubmissions from './tutor/screens/TutorAssignmentsSubmissions';
import SubmissionPage from './student/screens/SubmissionPage'
import MarksPage from './student/screens/MarksPage'
import AutotestsPage from './student/screens/AutotestsPage';
import UserProfile from './pages/UserProfile'
import { Typography } from '@mui/material';
import AssignmentSubmissions from './course-admin/screens/AssignmentSubmissions';
import AssUploadDemo from './student/screens/AssUploadDemo'
import StudentAssignments from './student/screens/StudentAssignments';
import EditClass from './site-admin/screens/EditClass';
import CourseAdminStudentSubmission from './course-admin/screens/CourseAdminStudentSubmission';
import MarkSubmission from './tutor/screens/MarkSubmission';
import AssignmentTestcases from './course-admin/screens/AssignmentTestcases'



const Pages = () => {
  const location = useLocation();
  const { user, } = useUser();
  const navigate = useNavigate();
  
  useEffect(() => {
    // Redirect to /login only if
    // user is not logged in and not visiting noAuthPaths, meaning logged outuser can access /forgotpassword
    // Check if user is not logged in and is trying to access a protected route
    // if (!user?.isLoggedIn && !noAuthPaths.includes(location.pathname)) {
    //   // Only navigate to /login if not already on /login or a no-auth path
    //   if (location.pathname !== '/login') {
    //     navigate('/login');
    //   }
    // }

  },[user, location, navigate]);
  
  return (
    <AppContainer>
      <Header/>
        <Routes>
        {/* Root route redirects based on the user's role */}
          <Route 
            path="/" 
            element={user?.isLoggedIn ? (
              user.role === 'Site Admin' ? <Navigate to="/siteadmin/dashboard" replace /> :
              user.role === 'Course Admin' ? <Navigate to="/courseadmin/dashboard" replace /> :
              user.role === 'Tutor' ? <Navigate to="/tutor/dashboard" replace /> :
              user.role === 'Student' ? <Navigate to="/student/dashboard" replace /> :
              <Navigate to="/unauthorized" replace />
            ) : <Navigate to="/login" replace />}/>

          {/* Login and Password Routes */}
          <Route 
            path="login" 
            element={user?.isLoggedIn ? (
              user.role === 'Site Admin' ? <Navigate to="/siteadmin/dashboard" replace /> :
              user.role === 'Course Admin' ? <Navigate to="/courseadmin/dashboard" replace /> :
              user.role === 'Tutor' ? <Navigate to="/tutor/dashboard" replace /> :
              user.role === 'Student' ? <Navigate to="/student/dashboard" replace /> :
              <Navigate to="/unauthorized" replace />
            ) : <Login />}
          />
          <Route path="forgotpassword" element={<ForgotPassword />} />
          <Route path="resetpassword" element={<ResetPassword />} />

          {/* Role-Specific Routes */}
          <Route element={<AppLayout />}>
            {/* Site Admin Routes */}
            <Route path="/siteadmin/dashboard" 
              element={<ProtectedRoute allowedRoles={['Site Admin']}><DashboardSiteAdmin /></ProtectedRoute>} />
            <Route path="/siteadmin/editcourse/:courseId" 
              element={<ProtectedRoute allowedRoles={['Site Admin']}><EditCourse /></ProtectedRoute>} />
            <Route path="/siteadmin/course/:courseId/class/:classId"
              element={<ProtectedRoute allowedRoles={['Site Admin']}><EditClass /></ProtectedRoute>} />
          
            {/* Course Admin Routes */}
            <Route path="/courseadmin/dashboard" 
              element={<ProtectedRoute allowedRoles={['Course Admin']}><Courses /></ProtectedRoute>} />
            <Route path="/courseadmin/course/:term/:course" 
              element={<ProtectedRoute allowedRoles={['Course Admin', 'Site Admin']}><Course /></ProtectedRoute>} />
            <Route path="/courseadmin/course/:termID/:courseID/submissions/assignment/:assignmentID"
              element={<ProtectedRoute allowedRoles={['Course Admin', 'Site Admin']}><AssignmentSubmissions /></ProtectedRoute>} />
            <Route path="/courseadmin/course/:termID/:courseID/assignment/:assignmentID/testcases"
              element={<ProtectedRoute allowedRoles={['Course Admin', 'Site Admin']}><AssignmentTestcases /></ProtectedRoute>} />
            <Route
              path="/courseadmin/course/:courseId/class/:classId"
              element={<ProtectedRoute allowedRoles={['Course Admin', 'Site Admin']}><EditClass /></ProtectedRoute>}/>
            <Route path= '/courseadmin/assignment/:assignmentID/student/:studentID/submission'
              element={<ProtectedRoute allowedRoles={['Course Admin', 'Site Admin']}><CourseAdminStudentSubmission /></ProtectedRoute>}/>

            <Route path="/courseadmin/assignment/:assignmentID/student/:studentID/mark" 
              element={<ProtectedRoute allowedRoles={['Course Admin', 'Tutor', 'Site Admin']}><MarkSubmission /></ProtectedRoute>} />


          {/* Tutor Routes */}
            <Route path="/tutor/dashboard" 
              element={<ProtectedRoute allowedRoles={['Tutor']}><TutorDashboard /></ProtectedRoute>} />
            <Route path="/tutor/class/:classID/assignments" 
              element={<ProtectedRoute allowedRoles={['Tutor']}><TutorAssignments /></ProtectedRoute>} />
            <Route path="/tutor/class/:classID/assignment/:assignmentID" 
             element={<ProtectedRoute allowedRoles={['Tutor']}><TutorAssignmentSubmissions /></ProtectedRoute>} />
            <Route path= '/tutor/assignment/:assignmentID/student/:studentID/submission'
              element={<ProtectedRoute allowedRoles={['Tutor']}><CourseAdminStudentSubmission /></ProtectedRoute>}/>

            <Route path="/tutor/assignment/:assignmentID/student/:studentID/mark" 
              element={<ProtectedRoute allowedRoles={['Course Admin', 'Tutor', 'Site Admin']}><MarkSubmission /></ProtectedRoute>} />
             

            {/* Student Routes */}
            <Route path="/student/dashboard" 
              element={<ProtectedRoute allowedRoles={['Student']}><StudentDashboard /></ProtectedRoute>} />
            <Route path="/student/course/:courseID/assignments" 
              element={<ProtectedRoute allowedRoles={['Student']}><StudentAssignments /></ProtectedRoute>} />
            <Route path="/student/assuploaddemo" 
              element={<ProtectedRoute allowedRoles={['Student']}><AssUploadDemo /></ProtectedRoute>} />
            <Route path="student/course/:courseID/:assignmentID/submit" 
              element={<ProtectedRoute allowedRoles={['Student']}><SubmissionPage /></ProtectedRoute>} />
            <Route path="student/course/:courseID/:assignmentID/marks" 
              element={<ProtectedRoute allowedRoles={['Student', 'Tutor', 'Course Admin', 'Site Admin']}><MarksPage /></ProtectedRoute>} />
               <Route path="student/course/:courseID/:assignmentID/autotests" 
              element={<ProtectedRoute allowedRoles={['Student', 'Tutor', 'Course Admin', 'Site Admin']}><AutotestsPage /></ProtectedRoute>} />
            <Route path="/userprofile" 
              element={<ProtectedRoute><UserProfile /></ProtectedRoute>} />
          
          </Route>
          {/* Unauthorized Access Page */}
          <Route path="/unauthorized" element={<Typography variant="h4">Unauthorized Access</Typography>} />
        </Routes>
      <Footer/>
    </AppContainer>
  );
};

export default Pages;

    // if (noAuthPaths.includes(location.pathname)) {
    //   // Remove user data from localStorage when on login or forgot password page
    //   setUser({ isLoggedIn: false, role: '', email: '', profilePic: '' });
    //   localStorage.removeItem('user');
    // }
/*  */