import React, { useState, useEffect, useCallback } from 'react';
import { Tabs, Tab, TextField, Box, IconButton, Input, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle, Button } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import CloseIcon from '@mui/icons-material/Close';

const FileViewer = ({ file_list, title, setUpdatedTestcaseFiles, setHasUnsavedChanges }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [fileContents, setFileContents] = useState(file_list);
  const [editingFile, setEditingFile] = useState(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [fileToDelete, setFileToDelete] = useState(null);
  const [hasUnsavedChanges, setLocalUnsavedChanges] = useState(false);

  const filenames = Object.keys(fileContents);

  useEffect(() => {
    setFileContents(file_list);
  }, [file_list]);

  const markUnsavedChanges = (isUnsaved) => {
    setLocalUnsavedChanges(isUnsaved);
    if (setHasUnsavedChanges) setHasUnsavedChanges(isUnsaved);
  };

  const handleTabChange = (event, newValue) => {
    setUpdatedTestcaseFiles(fileContents);
    markUnsavedChanges(false);
    setActiveTab(newValue);
  };

  const handleTextChange = (filename, event) => {
    setFileContents({
      ...fileContents,
      [filename]: event.target.value,
    });
    markUnsavedChanges(true);
  };

  const handleAddFile = () => {
    const newFilename = `new_file_${filenames.length + 1}.txt`;
    setFileContents((prev) => ({ ...prev, [newFilename]: "" }));
    setActiveTab(filenames.length);
    markUnsavedChanges(true);
  };

  const handleRenameFile = (event) => {
    if (event.key === "Enter" || event.type === "blur") {
      const newFilename = event.target.value.trim();
      if (newFilename && newFilename !== editingFile) {
        setFileContents((prev) => {
          const { [editingFile]: content, ...rest } = prev;
          return { ...rest, [newFilename]: content };
        });
        setUpdatedTestcaseFiles({ ...fileContents, [newFilename]: fileContents[editingFile] });
        markUnsavedChanges(true);
      }
      setEditingFile(null);
    }
  };

  const openDeleteDialog = (filename) => {
    setFileToDelete(filename);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (fileToDelete) {
      const updatedFileContents = { ...fileContents };
      delete updatedFileContents[fileToDelete];
      setFileContents(updatedFileContents);
      setActiveTab((prev) => (prev >= filenames.length - 1 ? Math.max(0, prev - 1) : prev));
      setUpdatedTestcaseFiles(updatedFileContents);
      markUnsavedChanges(true);
    }
    setDeleteDialogOpen(false);
    setFileToDelete(null);
  };

  const saveChanges = useCallback(() => {
    setUpdatedTestcaseFiles(fileContents);
    markUnsavedChanges(false);
  }, [fileContents, setUpdatedTestcaseFiles]);

  useEffect(() => {
    if (hasUnsavedChanges) {
      const inactivityTimer = setTimeout(saveChanges, 3000);
      return () => clearTimeout(inactivityTimer);
    }
  }, [hasUnsavedChanges, saveChanges]);

  return (
    <div style={{ flex: 1, padding: "10px", border: "1px solid #ddd", borderRadius: "5px" }}>
      <h4 style={{ margin: "0 0 5px 0", fontSize: "1rem" }}>{title}</h4>

      <div style={{ display: 'flex', alignItems: 'center' }}>
        <Tabs value={activeTab} onChange={handleTabChange}>
          {filenames.map((filename, index) => (
            <Tab
              key={filename}
              label={
                editingFile === filename ? (
                  <Input
                    defaultValue={filename}
                    onBlur={handleRenameFile}
                    onKeyDown={handleRenameFile}
                    autoFocus
                    size="small"
                    style={{ fontSize: "0.875rem", width: "100px" }}
                  />
                ) : (
                  <div style={{ display: 'flex', alignItems: 'center', color: 'black' }}>
                    {filename}
                    {activeTab === index && (
                      <IconButton
                        onClick={(e) => {
                          e.stopPropagation();
                          openDeleteDialog(filename);
                        }}
                        size="small"
                        aria-label="remove file"
                        style={{ marginLeft: '5px' }}
                      >
                        <CloseIcon fontSize="small" />
                      </IconButton>
                    )}
                  </div>
                )
              }
              onDoubleClick={() => setEditingFile(filename)}
            />
          ))}
        </Tabs>
        <IconButton onClick={handleAddFile} aria-label="add file" style={{ marginLeft: 'auto' }}>
          <AddIcon />
        </IconButton>
      </div>

      {filenames.map((filename, index) => (
        <div key={filename} role="tabpanel" hidden={activeTab !== index} style={{ padding: "16px", marginTop: "16px" }}>
          {activeTab === index && (
            <Box>
              <TextField
                multiline
                rows={4}
                value={fileContents[filename]}
                onChange={(event) => handleTextChange(filename, event)}
                onBlur={saveChanges}
                variant="outlined"
                fullWidth
              />
            </Box>
          )}
        </div>
      ))}

      <Dialog open={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} aria-labelledby="delete-confirmation-dialog">
        <DialogTitle id="delete-confirmation-dialog">Confirm Deletion</DialogTitle>
        <DialogContent>
          <DialogContentText>
            Are you sure you want to delete the file "{fileToDelete}"?
          </DialogContentText>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDeleteDialogOpen(false)} color="primary">
            Cancel
          </Button>
          <Button onClick={confirmDelete} color="secondary" autoFocus>
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </div>
  );
};

export default FileViewer;
