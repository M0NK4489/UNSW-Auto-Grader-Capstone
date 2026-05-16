import React, { useState } from 'react';
import { Button, Modal, Box, Typography, TextField, 
  Table, TableBody, TableCell, TableContainer, TableHead, 
  TableRow, Paper, Checkbox } from '@mui/material';
import axios from 'axios';
import { useNotification } from '../../NotificationContext';

const AddStudentButton = ({ classId, setRefresh, currentStudents }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [selectedZids, setSelectedZids] = useState([]);
  const [dropdownList, setDropdownList] = useState([]);
  const [filteredDropdownList, setFilteredDropdownList] = useState([])
  const [searchTerm, setSearchTerm] = useState('')

  const handleOpen = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/admin/get-all-students`);
      setDropdownList(response.data);
      setFilteredDropdownList(response.data);
      setOpen(true);
    } catch (err) {
      setError('Failed to get dropdown values');
    }
  };
  
  const handleSubmit = async () => {
    try {
      await axios.post(`http://localhost:8000/admin/class/${classId}/students`, { zid: selectedZids });
      setRefresh(true);  // Trigger refresh after adding student
      handleClose();     // Close modal on success
    } catch (err) {
      setError('Failed to add student');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setError(''); // Clear error message when closing modal
    setSearchTerm('');
    setFilteredDropdownList(dropdownList);
  };

  const handleRowSelection = (zid) => {
    setSelectedZids((prevSelected) =>
      prevSelected.includes(zid)
        ? prevSelected.filter((id) => id !== zid)
        : [...prevSelected, zid]
    );
  };

  const handleSearch = (event) => {
    const searchValue = event.target.value.toLowerCase();
    setSearchTerm(searchValue);

    const filteredList = dropdownList.filter(
      (student) =>
        student.zid.toLowerCase().includes(searchValue) || student.name.toLowerCase().includes(searchValue)
    );
    setFilteredDropdownList(filteredList);
  };

  const isAlreadyStudent = (zid) => {
    return currentStudents.some((student) => student.StudentZID === zid);
  };

  return (
    <div>
      <Button
        type="addStudent"
        variant="contained"
        size="small"
        sx={{ borderRadius: '20px', textTransform: 'none', height: '38px', fontSize: '14px', padding: '8px 16px' }}
        onClick={handleOpen}
      >
        + Add Students
      </Button>

      {/* Modal Pop-up */}
      <Modal open={open} onClose={handleClose}>
        <Box sx={{ ...modalStyle }}>
          <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center' }}>
            <Typography variant="h6" sx={{ mb: 2 }}>
              Add New User
            </Typography>
          </Box>

          <Box display="flex" alignItems="center">
            <TextField
              name="studentSearch"
              placeholder="Search students" 
              fullWidth
              size="small" 
              value={searchTerm}
              onChange={(e) => handleSearch(e)}
            />
            <Button
              variant="contained"
              color="primary"
              sx={{ marginLeft: '10px', borderRadius: '20px', textTransform: 'none' }}
              onClick={handleSubmit}
            >
              Save
            </Button>
            <Button onClick={handleClose} variant="outlined" sx={{ color: 'grey', marginLeft: '10px', borderRadius: '20px', textTransform: 'none' }}>
              Cancel
            </Button>
          </Box>
          
          <TableContainer component={Paper} sx={{  }}>
            <Table stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell>Select</TableCell>
                  <TableCell>zID</TableCell>
                  <TableCell>Name</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
              {filteredDropdownList.map((student) => {
                  const alreadyStudent = isAlreadyStudent(student.zid);
                  return (
                    <TableRow key={student.zid}>
                      <TableCell>
                        <Checkbox
                          checked={selectedZids.includes(student.zid)}
                          onChange={() => handleRowSelection(student.zid)}
                          disabled={alreadyStudent} // Disable if already an student
                        />
                      </TableCell>
                      <TableCell
                        sx={{
                          color: alreadyStudent ? 'text.disabled' : 'text.primary',
                        }}
                      >
                        {student.zid}
                      </TableCell>
                      <TableCell
                        sx={{
                          color: alreadyStudent ? 'text.disabled' : 'text.primary',
                        }}
                      >
                        {student.name}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </TableContainer>
          {error && <Typography color="error">{error}</Typography>}

        </Box>
      </Modal>
    </div>
  );
};

// Modal styling
const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: '80%',
  height: '80vh',
  overflowY: 'auto', // Enable vertical scrolling for overflow
  bgcolor: 'background.paper',
  borderRadius: '10px',
  boxShadow: 24,
  p: 4,
};

export default AddStudentButton;