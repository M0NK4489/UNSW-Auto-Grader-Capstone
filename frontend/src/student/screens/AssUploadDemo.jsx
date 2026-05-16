import React, { useState } from 'react';
import JSZip from 'jszip';
import { Button } from '@mui/material';
import axios from 'axios';
import { useUser } from '../../UserContext'

// const AssUploadDemo = ({ assignmentID, studentZID }) => {
const AssUploadDemo = () => {
	const { user, setUser } = useUser();
  const [files, setFiles] = useState([]);
  
  const handleDirectoryUpload = (e) => {
    const selectedFiles = e.target.files;
    setFiles(selectedFiles);
  };

  const zipAndUpload = async () => {
    const zip = new JSZip();

    //Adds each file to the zip object
    Array.from(files).forEach(file => {
      zip.file(file.webkitRelativePath, file); 
    });

    // generate the zip file as a blob
    const zipBlob = await zip.generateAsync({ type: 'blob' })

    // idk what this does
    const formData = new FormData()
    formData.append('zip', zipBlob, 'assignment.zip') 

    var studentZID = 'z1234570'
    var assignmentID = 121

    // send zip to the backend
    try {
      const response = await axios.post(`http://localhost:8000/student/${user.zid}/assignments/${assignmentID}/upload`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      console.log(response.data);
    } catch (error) {
      console.error("Error uploading assignment:", error);
    }
  };

  return (
    <div>
      <input
        type="file"
        webkitdirectory="true"
        directory="true"
        onChange={handleDirectoryUpload}
        multiple
      />
      <Button onClick={zipAndUpload}>Upload Assignment</Button>
    </div>
  );
};

export default AssUploadDemo;
