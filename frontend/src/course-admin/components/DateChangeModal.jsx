import React from 'react';
import { Box, Button, Modal, Typography, Stack } from '@mui/material';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';

const ChangeSubmissionDateModal = ({
  open,
  onClose,
  onSubmit,
  newSubmissionDate,
  setNewSubmissionDate,
}) => {
  return (
    <Modal
      open={open}
      onClose={onClose}
      aria-labelledby="change-submission-date-modal"
      aria-describedby="modal-to-change-submission-date"
    >
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: 400,
          bgcolor: 'background.paper',
          p: 4,
          borderRadius: '8px',
        }}
      >
        <Typography
          id="change-submission-date-modal"
          variant="h6"
          component="h2"
        >
          Change Submission Date
        </Typography>
        <LocalizationProvider dateAdapter={AdapterDayjs}>
          <DateTimePicker
            label="New Submission Date"
            value={newSubmissionDate}
            onChange={(date) => setNewSubmissionDate(date)}
            sx={{ marginTop: 2, width: '100%' }}
          />
        </LocalizationProvider>
        <Stack
          direction="row"
          spacing={2}
          justifyContent="flex-end"
          sx={{ marginTop: '20px' }}
        >
          <Button
            variant="contained"
            color="primary"
            onClick={onSubmit}
            sx={{
              textTransform: 'none',
              borderRadius: '50px',
            }}
          >
            Update
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            onClick={onClose}
            sx={{
              textTransform: 'none',
              borderRadius: '50px',
            }}
          >
            Cancel
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
};

export default ChangeSubmissionDateModal;