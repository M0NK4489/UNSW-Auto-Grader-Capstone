import React, { useRef, useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Box, Typography, TextField, LinearProgress, Alert, Snackbar } from '@mui/material';
import axios from 'axios';
import JSZip from 'jszip';

const Popup = ({ open, handleClose, onSuccess, title, assignmentID, assignmentName, studentZID }) => {
  const fileInputRef = useRef(null); // Reference to the hidden input element
  const [selectedFiles, setSelectedFiles] = useState([]); // State to store the selected files
  const [selectedFileNames, setSelectedFileNames] = useState([]); // State to store the selected file names
  const [zipFileName, setZipFileName] = useState('');
  const [uploadProgress, setUploadProgress] = useState(0); // State for upload progress
  const [uploading, setUploading] = useState(false); // State to indicate if upload is in progress
  const [successSnackbarOpen, setSuccessSnackbarOpen] = useState(false); // State for success snackbar
  const [errorSnackbarOpen, setErrorSnackbarOpen] = useState(false); // State for error snackbar
  const [errorMessage, setErrorMessage] = useState(''); // State for error messages

  const allowedFileExtensions = [
    '.png',
    '.jpg',
    '.jpeg',
    '.pdf',
    '.txt',
    '.rtf',
    '.csv',
    '.c',
    '.py',
    '.js',
    '.jsx',
    // Add other extensions as needed
  ];

  // Utility function to get file extension
  const getFileExtension = (filename) => {
    return filename.slice(((filename.lastIndexOf('.') - 1) >>> 0) + 2).toLowerCase();
  };
  // Handle form submission
  const handleSubmit = async () => {
    if (selectedFiles.length === 0) {
      console.error('No files selected');
      setErrorMessage('No files selected');
      setErrorSnackbarOpen(true);
      return;
    }

    //Check if all selected files have allowed types
     const invalidFiles = selectedFiles.filter(
      (file) => !allowedFileExtensions.includes(`.${getFileExtension(file.name)}`)
    );

    if (invalidFiles.length > 0) {
      alert(
        `The following file types are not allowed: ${invalidFiles
          .map((file) => file.name)
          .join(', ')}`
      );
      setErrorSnackbarOpen(true);
      return;
    }


    const currentDate = new Date();
    const formattedDate = currentDate.toISOString().slice(0, 19).replace('T', ' '); // Format it
    const zip = new JSZip();

    selectedFiles.forEach((file, index) => {
      zip.file(file.name, file);
    });

    try {
      const zippedBlob = await zip.generateAsync({ type: 'blob' });

      const formData = new FormData();
      formData.append('AssignmentID', assignmentID); // Pass assignment ID
      formData.append('AssignmentName', assignmentName); // Pass assignment ID
      formData.append('StudentzID', studentZID); // Pass student's unique ID
      formData.append('SubmissionDateTime', formattedDate); // Pass the submission date and time
      formData.append('file', zippedBlob, `${zipFileName || 'submission'}.zip`);

      setUploading(true); // Start upload
      setUploadProgress(0); // Reset progress

      const response = await axios.post(
        'http://localhost:8000/student/upload_submission/',
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
          },
          onUploadProgress: (progressEvent) => {
            const percentCompleted = Math.round(
              (progressEvent.loaded * 100) / progressEvent.total
            );
            setUploadProgress(percentCompleted);
          },
        }
      );

      console.log('Files uploaded successfully:', response.data);

      // Reset states
      handleClosePopup();
      onSuccess();

      // Show success snackbar
      setSuccessSnackbarOpen(true);
    } catch (error) {
      console.error('Error uploading files:', error);
      setErrorMessage('There was an error uploading your files. Please try again.');
      setErrorSnackbarOpen(true);
    } finally {
      setUploading(false); // End upload
      setUploadProgress(0); // Reset progress
    }
  };

  // Handle file input change (for multiple files)
  const handleFileChange = (event) => {
    const files = Array.from(event.target.files); // Get the selected files as an array
    if (files.length > 0) {
      setSelectedFiles(files); // Set the selected files in state
      setSelectedFileNames(files.map((file) => file.name)); // Set the selected file names in state
      console.log('Selected files:', files);
    }
  };

  // Handle closing the popup and resetting states
  const handleClosePopup = () => {
    setSelectedFiles([]);
    setSelectedFileNames([]);
    setZipFileName('');
    handleClose();
  };

  // Trigger the hidden file input click when the button is clicked
  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  // Handle closing the success snackbar
  const handleSuccessSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setSuccessSnackbarOpen(false);
  };

  // Handle closing the error snackbar
  const handleErrorSnackbarClose = (event, reason) => {
    if (reason === 'clickaway') {
      return;
    }
    setErrorSnackbarOpen(false);
  };

  return (
    <>
      <Dialog open={open} onClose={handleClosePopup} maxWidth="sm" fullWidth>
        <DialogTitle>{title}</DialogTitle>
        <DialogContent>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'flex-start',
              flexDirection: 'column',
            }}
          >
            {/* Text field for custom zip file name */}
            <TextField
              label="Enter Zip File Name"
              name="zip-file-name"
              value={zipFileName}
              onChange={(e) => setZipFileName(e.target.value)}
              sx={{ marginBottom: 2 }}
              disabled={uploading}
            />
            <input
              type="file"
              ref={fileInputRef}
              style={{ display: 'none' }} // Hide the input element
              onChange={handleFileChange} // Capture the files when they are selected
              multiple // Allow multiple file selection
              accept=".png,.jpg,.jpeg,.pdf,.txt,.rtf,.csv,.c,.py,.js,.jsx" // Specify allowed file types
            />
            <Button
              variant="contained"
              color="primary"
              type="select-files"
              onClick={handleUploadClick}
              sx={{
                textTransform: 'none',
                borderRadius: '30px',
                border: '1px solid grey',
                marginBottom: 2,
              }}
              disabled={uploading} // Disable button during upload
            >
              Select Files
            </Button>

            {/* Display the selected file names if available */}
            {selectedFileNames.length > 0 && (
              <Box sx={{ marginTop: 2, maxHeight: 200, overflowY: 'auto' }}>
                {selectedFileNames.map((fileName, index) => (
                  <Typography key={index}>Selected file: {fileName}</Typography>
                ))}
              </Box>
            )}

            {/* Show upload progress if uploading */}
            {uploading && (
              <Box sx={{ width: '100%', marginTop: 2 }}>
                <LinearProgress variant="determinate" value={uploadProgress} />
                <Typography variant="body2" color="textSecondary">
                  Uploading: {uploadProgress}%
                </Typography>
              </Box>
            )}
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePopup} color="black" disabled={uploading}>
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            color="blue"
            disabled={uploading || selectedFiles.length === 0}
          >
            Submit
          </Button>
        </DialogActions>
      </Dialog>

      {/* Success Snackbar */}
      <Snackbar
        open={successSnackbarOpen}
        autoHideDuration={6000}
        onClose={handleSuccessSnackbarClose}
        // anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleSuccessSnackbarClose}
          severity="success"
          sx={{ width: '100%' }}
        >
          Files uploaded successfully!
        </Alert>
      </Snackbar>

      {/* Error Snackbar */}
      <Snackbar
        open={errorSnackbarOpen}
        autoHideDuration={6000}
        onClose={handleErrorSnackbarClose}
        // anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={handleErrorSnackbarClose}
          severity="error"
          sx={{ width: '100%' }}
        >
          {errorMessage}
        </Alert>
      </Snackbar>
    </>
  );
};

export default Popup;