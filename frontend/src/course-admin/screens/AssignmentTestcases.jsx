import React, { useState } from "react";
import { useLocation } from "react-router-dom";
import TestcaseList from "../components/TestcaseList";
import TestcaseEditor from "../components/TestcaseEditor";

const AssignmentTestcases = () => {
  const { state } = useLocation();
  const assignmentTitle = state.assignmentName;
  const assignmentID = state.assignmentID;

  const [selectedTestcase, setSelectedTestcase] = useState(null);

  // Callback function to handle item selection
  const handleTestcaseSelect = (testcase) => {
    setSelectedTestcase(testcase);
  };

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {/* Header */}
      <div style={{ position: "absolute", top: 0, left: 10, padding: "10px" }}>
        <h2>COMP0000 25T3 - {assignmentTitle}</h2>
      </div>
      

      {/* Sidebar */}
      <div
        style={{
          width: "25%",
          borderRight: "1px solid #ddd",
          padding: "15px",
          paddingTop: "20px",
        }}
      >        
        <TestcaseList
          assignmentID={assignmentID}
          assignmentName={assignmentTitle}
          onTestcaseSelect={handleTestcaseSelect} // Pass callback to TestcaseList
        />
      </div>



      {/* Main Content Area */}
      <div style={{ flex: 1, paddingLeft: "20px", paddingTop: "30px" }}>
      {selectedTestcase && (
          <TestcaseEditor
            assignmentID={assignmentID}
            assignmentName={assignmentTitle}
            testcaseName={selectedTestcase}
          />
        )}
      </div>
    </div>
  );
};

export default AssignmentTestcases;
