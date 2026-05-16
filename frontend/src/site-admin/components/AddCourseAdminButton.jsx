import React, { useState } from 'react';
import { Button, Modal, Box, Typography, TextField, 
  Table, TableBody, TableCell, TableContainer, TableHead, 
  TableRow, Paper, Checkbox } from '@mui/material';
import axios from 'axios';
import Autocomplete from '@mui/material/Autocomplete';

const AddCourseAdminButton = ({ courseId, setRefresh, currentAdmins }) => {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const [selectedZids, setSelectedZids] = useState([]);
  const [dropdownList, setDropdownList] = useState([]);
  const [filteredDropdownList, setFilteredDropdownList] = useState([])
  const [searchTerm, setSearchTerm] = useState('')


  // Handle open and close modal
  const handleOpen = async () => {
    try {
      const response = await axios.get(`http://localhost:8000/admin/get-all-course-admin`);
      setDropdownList(response.data);
      setFilteredDropdownList(response.data);
      setOpen(true);
    } catch (err) {
      setError('Failed to get dropdown values');
    }
  };

  const handleSubmit = async () => {
    try {
      await axios.post(`http://localhost:8000/admin/course/${courseId}/staff`, { course_admin_id: selectedZids }); // Correct the key to match backend
      handleClose(); // Close the modal on success
      setSelectedZids(''); // Reset input
      setRefresh(true); // Set refresh flag to true to trigger re-fetching of course info in EditCourse
    } catch (err) {
      setError('Failed to add course admin');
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

  // Handle form submission


  const handleSearch = (event) => {
    const searchValue = event.target.value.toLowerCase();
    setSearchTerm(searchValue);

    const filteredList = dropdownList.filter(
      (admin) =>
        admin.zid.toLowerCase().includes(searchValue) || admin.name.toLowerCase().includes(searchValue)
    );
    setFilteredDropdownList(filteredList);
  };

  const isAlreadyAdmin = (zid) => {
    return currentAdmins.some((admin) => admin.zid === zid);
  };

  return (
    <div>
      <Button
  variant="contained"
  type="addLecturer"
  sx={{
    textTransform: 'none', 
    borderRadius: '20px',
    fontSize: '15px', 
    height: '40px',
    padding: '8px 16px',
  }}
  onClick={handleOpen}
>
  + Add Course Admin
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
              name="lecturerSearch"
              placeholder="Search course admin" 
              fullWidth
              size="small" 
              value={searchTerm}
              onChange={(e) => handleSearch(e)}
            />
            <Button
              variant="contained"
              color="primary"
              sx={{ marginLeft: '10px', textTransform: 'none', borderRadius: '20px',  }}
              onClick={handleSubmit}
            >
              Save
            </Button>
            <Button onClick={handleClose} variant="outlined" sx={{ color: 'grey', marginLeft: '10px', textTransform: 'none', borderRadius: '20px' }}>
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
              {filteredDropdownList.map((admin) => {
                  const alreadyAdmin = isAlreadyAdmin(admin.zid); // Check if this admin is already in `currentAdmins`
                  return (
                    <TableRow key={admin.zid}>
                      <TableCell>
                        <Checkbox
                          checked={selectedZids.includes(admin.zid)}
                          onChange={() => handleRowSelection(admin.zid)}
                          disabled={alreadyAdmin} // Disable if already an admin
                        />
                      </TableCell>
                      <TableCell
                        sx={{
                          color: alreadyAdmin ? 'text.disabled' : 'text.primary',
                        }}
                      >
                        {admin.zid}
                      </TableCell>
                      <TableCell
                        sx={{
                          color: alreadyAdmin ? 'text.disabled' : 'text.primary',
                        }}
                      >
                        {admin.name}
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

export default AddCourseAdminButton;