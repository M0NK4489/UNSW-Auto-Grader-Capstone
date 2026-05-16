import React, { useState, useEffect, useCallback } from "react";
import { Button, TextField } from "@mui/material";
import axios from "axios";
import FileViewer from "./FileViewer";

const ShowTestcaseEditor = ({ assignmentID, assignmentName, testcaseName, onTestcaseAdded }) => {
  const [testcaseData, setTestcaseData] = useState(null);
  const [command, setCommand] = useState("");
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  // Function to fetch initial testcase data
  const fetchTestcaseData = useCallback(async () => {
    try {
      const response = await axios.get("http://localhost:8000/courseadmin/get_testcase_data", {
        params: { assignmentID, assignmentName, testcaseName },
      });
      setTestcaseData(response.data);
      setCommand(response.data.command || ""); // Set command to an empty string if it’s null
      if (onTestcaseAdded) onTestcaseAdded();
    } catch (error) {
      console.error("Failed to retrieve test case data:", error);
    }
  }, [assignmentID, assignmentName, testcaseName, onTestcaseAdded]);

  // Save function used for both manual save and autosave
  const saveTestcaseData = useCallback(
    async (currentCommand = command, currentTestcaseData = testcaseData) => {
      if (!currentTestcaseData) return;
  
      const dataToSave = {
        assignmentID,
        assignmentName,
        testcase_name: testcaseName,
        command: currentCommand,
        inputs: currentTestcaseData.inputs,
        outputs: currentTestcaseData.outputs,
      };
  
      try {
        await axios.post("http://localhost:8000/courseadmin/update_testcase", dataToSave);
        setHasUnsavedChanges(false); // Reset the unsaved changes flag
        if (onTestcaseAdded) onTestcaseAdded();
      } catch (error) {
        console.error("Failed to save test case data:", error);
        setHasUnsavedChanges(true); // Revert flag if save fails
      }
    },
    [assignmentID, assignmentName, testcaseName, onTestcaseAdded]
  );
  
  const handleSaveButtonClick = () => {
    const currentCommand = command;
    const currentTestcaseData = { ...testcaseData };
  
    setHasUnsavedChanges(false); // Indicate save in progress
    saveTestcaseData(currentCommand, currentTestcaseData);
  };
  



  // Fetch testcase data on component load or testcaseName change
  useEffect(() => {
    if (testcaseName) fetchTestcaseData();
  }, [testcaseName, fetchTestcaseData]);

  return (
    <div style={{ flex: 1, paddingLeft: "20px", paddingTop: "15px" }}>
      <div style={{ marginBottom: "20px" }}>
        <label>Test will be run with commandline</label>
        <TextField
          label="eg. python3 main.py < input.txt 3 5"
          name="command"
          value={command}
          onChange={(e) => {
            setCommand(e.target.value);
            setHasUnsavedChanges(true);
          }}
          onBlur={() => {
            setHasUnsavedChanges(true);  // Trigger save on blur
          }}
          variant="outlined"
          size="small"
          style={{ marginTop: "10px", width: "100%" }}
        />
      </div>

      {testcaseData?.inputs && (
        <FileViewer
          name="input"
          file_list={testcaseData.inputs}
          title="Input files"
          setUpdatedTestcaseFiles={(updatedInputs) => {
            setTestcaseData((prev) => ({ ...prev, inputs: updatedInputs }));
            setHasUnsavedChanges(true);
          }}
          setHasUnsavedChanges={setHasUnsavedChanges}
        />
      )}

      {testcaseData?.outputs && (
        <FileViewer
          name="output"
          file_list={testcaseData.outputs}
          title="Output files"
          setUpdatedTestcaseFiles={(updatedOutputs) => {
            setTestcaseData((prev) => ({ ...prev, outputs: updatedOutputs }));
            setHasUnsavedChanges(true);
          }}
          setHasUnsavedChanges={setHasUnsavedChanges}
        />
      )}

      <Button variant="contained" color="primary" onClick={handleSaveButtonClick} style={{ marginTop: "16px" }}>
        Save Changes
      </Button>
    </div>
  );
};

export default ShowTestcaseEditor;
