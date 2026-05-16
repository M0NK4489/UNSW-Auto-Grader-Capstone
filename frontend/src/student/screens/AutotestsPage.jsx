import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import { Box, Snackbar, Alert, Typography } from '@mui/material';
import AssignmentInfo from '../components/AssignmentInfo';
import TestCaseList from '../components/TestCaseList';
import TestCaseOutput from '../components/TestCaseOutput';
import FinalMark from '../components/FinalMark';
import SubmitButton from '../../auth/components/SubmitButton';
import { useUser } from '../../UserContext';


const AutotestsPage = () => {
  const { courseID, assignmentID } = useParams();
  const navigate = useNavigate();
  const { user } = useUser();
  const { state } = useLocation()
  const studentZID = state?.StudentZID || user.zid;

  const [openSnackbar, setOpenSnackbar] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fetchedTestCases, setFetchedTestCases] = useState([]); // For test case list
  const [autotestResults, setAutotestResults] = useState([]);    // For autotest results
  const [combinedTestCases, setCombinedTestCases] = useState([]); // Combined list
  const [selectedTestcase, setSelectedTestcase] = useState(null);
  const [inputContent, setInputContent] = useState('');
  const [outputContent, setOutputContent] = useState('');
  const [assignmentInfo, setAssignmentInfo] = useState(null);
  const [finalMark, setFinalMark] = useState(null);
  const [totalTests, setTotalTests] = useState('0')
  const [passedTests, setPassedTests] = useState('0')

  console.log(state)

  const handleCloseSnackbar = () => setOpenSnackbar(false);
  const handleBack = () => navigate(-1);

  // Fetch Assignment Info
  const fetchAssignment = async () => {
    try {
      const response = await axios.get('http://localhost:8000/student/get_assignment', {
        params: {
          courseID,
          assignment_id: assignmentID,
          zid: studentZID,
        },
      });
      setAssignmentInfo(response.data);
    } catch (err) {
      console.error('Error fetching Assignment:', err);
    }
  };

  // Fetch Test Cases List
  const fetchTestCases = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/student/get_all_testcases`, {
        params: { assignmentID },
      });
      console.log(`testcase response: `, response.data);
      setFetchedTestCases(response.data);
    } catch (err) {
      console.error('Failed to fetch testcases:', err);
      setErrorMessage('Failed to fetch testcases, contact course admin / IT desk');
      setOpenSnackbar(true);
    }
  };

  // Fetch Autotest Results and Final Mark
  const fetchAutotestResults = async () => {
    // const studentZID = user.zid
    try {
      const response = await axios.get('http://localhost:8000/student/get_autotest_result', {
        params: {
          assignmentName: assignmentInfo.assignment_name,
          assignmentID,
          studentZID
        },
      });

      console.log(`autotest result: `, response.data);

      if (response.data.length > 0) {
        const submission = response.data[0]; // Assuming only one submission is relevant
        
        const testcases = submission.testcases || [];
        const totalTests = testcases.length;
        const passedTests = submission.final_mark;
        const finalMark = Math.round((passedTests / totalTests) * 100);
        
        setTotalTests(totalTests);
        setPassedTests(passedTests)
        setAutotestResults(testcases);
        setFinalMark(finalMark);
      }
    } catch (error) {
      console.error('Failed to fetch autotest results:', error);
      setErrorMessage('Failed to fetch autotest results');
      setOpenSnackbar(true);
    }
  };

// Combine Test Cases with Autotest Results, Combined 
// joins all details from the Testcase (sample, paths, name)
// and Autotest (actual output, correctness)
//   // [
//     {
//       "testcaseName": "testcasenew",
//       "inputPath": "./automarking/assignments/Good Mythical Morning-49/input/testcasenew",
//       "outputPath": "./automarking/assignments/Good Mythical Morning-49/output/testcasenew",
//       "status": false,
//       "actual_output": "8"
//   },
//   {
//       "testcaseName": "another test",
//       "inputPath": "./automarking/assignments/Good Mythical Morning-49/input/another test",
//       "outputPath": "./automarking/assignments/Good Mythical Morning-49/output/another test",
//       "status": true,
//       "actual_output": "8"
//   },
//   {
//       "testcaseName": "should work",
//       "inputPath": "./automarking/assignments/Good Mythical Morning-49/input/should work",
//       "outputPath": "./automarking/assignments/Good Mythical Morning-49/output/should work",
//       "status": false,
//       "actual_output": "Usage: python3 main.py <num1> <num2>"
//   }
// ]

  useEffect(() => {
    if (fetchedTestCases.length > 0 && autotestResults.length > 0) {
      const combined = fetchedTestCases.map((testcase) => {
        const autotestResult = autotestResults.find((result) => result.testcase_name === testcase.testcaseName);
        return {
          ...testcase,
          status: autotestResult ? autotestResult.status : false,
          actual_output: autotestResult ? autotestResult.actual_output : 'No output available',
        };
      });
      setCombinedTestCases(combined);
      console.log(`combined test cases: `, combinedTestCases)
    }
  }, [fetchedTestCases, autotestResults]);

  // Fetch Sample Input and Output for Selected Test Case
  const handleTestCaseClick = async (testcase) => {
    setSelectedTestcase(testcase);
    try {
      const response = await axios.get(`http://localhost:8000/courseadmin/get_testcase_data`, {
        params: { 
          assignmentID,
          assignmentName: assignmentInfo.assignment_name,
          testcaseName: testcase.testcaseName,
        },
      });
      console.log(`testcase file response: `, response.data);
      
      // Extract input and output values from response
      const inputValues = Object.values(response.data.inputs).join("\n");
      const outputValues = Object.values(response.data.outputs).join("\n");
      
      setInputContent(inputValues);
      setOutputContent(outputValues);
    } catch (err) {
      console.error('Failed to fetch test case files:', err);
      setErrorMessage('Failed to fetch test case files, please try again later');
      setOpenSnackbar(true);
    }
  };

  // Initial Fetches
  useEffect(() => {
    fetchAssignment();
  }, []);

  useEffect(() => {
    if (assignmentInfo && assignmentID) {
      fetchTestCases();
      fetchAutotestResults();
    }
  }, [assignmentInfo, assignmentID]);

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px', height: '100%' }}>
      {assignmentInfo ? (
        <AssignmentInfo assignmentInfo={assignmentInfo} />
      ) : (
        <Typography>No assignment data available</Typography>
      )}
      <Box sx={{ display: 'flex', flexDirection: 'row', gap: '20px', flex: '1', height: '100%' }}>
        <TestCaseList
          combinedTestCases={combinedTestCases}
          selectedTestcase={selectedTestcase}
          handleTestCaseClick={handleTestCaseClick}
        />
        <TestCaseOutput
          inputContent={inputContent}
          outputContent={outputContent}
          selectedTestcase={selectedTestcase}
        />
      </Box>
      
      <Box>
        <FinalMark finalMark={finalMark}/>
        <Typography>Testcases Passed: {passedTests}/{totalTests}</Typography>
      </Box>
      
      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <SubmitButton variant="contained" color="primary" label="Back" onClick={handleBack} />
      </div>
      <Snackbar open={openSnackbar} autoHideDuration={6000} onClose={handleCloseSnackbar}>
        <Alert onClose={handleCloseSnackbar} severity="error">
          {errorMessage}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default AutotestsPage;
