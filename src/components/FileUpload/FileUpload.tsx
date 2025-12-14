/**
 * File Upload Component
 * 
 * Reusable component for uploading files to Cloudflare R2 storage.
 * Supports drag-and-drop, multiple files, progress tracking, and file preview.
 */

import React, { useState, useRef, useCallback } from 'react';
import {
  Box,
  Button,
  Typography,
  LinearProgress,
  IconButton,
  Paper,
  Grid,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  CloudUpload,
  InsertDriveFile,
  Image,
  VideoFile,
  AudioFile,
  PictureAsPdf,
  Close,
  CheckCircle,
  Error as ErrorIcon,
} from '@mui/icons-material';
import { fileService, FileUploadResponse } from '@/services/api/fileService';

interface UploadedFile {
  id: string;
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  response?: FileUploadResponse;
  error?: string;
}

interface FileUploadProps {
  onUploadComplete?: (files: FileUploadResponse[]) => void;
  onUploadError?: (error: string) => void;
  accept?: string;
  multiple?: boolean;
  maxSize?: number;
  maxFiles?: number;
  folder?: string;
  uploadType?: 'general' | 'image' | 'video' | 'document';
  showPreview?: boolean;
  disabled?: boolean;
  label?: string;
  helperText?: string;
}

const getFileIcon = (mimeType: string) => {
  if (mimeType.startsWith('image/')) return <Image color="primary" />;
  if (mimeType.startsWith('video/')) return <VideoFile color="secondary" />;
  if (mimeType.startsWith('audio/')) return <AudioFile color="info" />;
  if (mimeType === 'application/pdf') return <PictureAsPdf color="error" />;
  return <InsertDriveFile color="action" />;
};

const FileUpload: React.FC<FileUploadProps> = ({
  onUploadComplete,
  onUploadError,
  accept = '*/*',
  multiple = false,
  maxSize = 50 * 1024 * 1024, // 50MB default
  maxFiles = 10,
  folder,
  uploadType = 'general',
  showPreview = true,
  disabled = false,
  label = 'Upload Files',
  helperText,
}) => {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateId = () => Math.random().toString(36).substring(2, 9);

  const validateFile = useCallback(
    (file: File): { valid: boolean; error?: string } => {
      // Check file size
      if (file.size > maxSize) {
        return {
          valid: false,
          error: `File "${file.name}" exceeds maximum size of ${fileService.formatFileSize(maxSize)}`,
        };
      }

      // Check file type based on uploadType
      if (uploadType === 'image') {
        if (!file.type.startsWith('image/')) {
          return { valid: false, error: `File "${file.name}" is not an image` };
        }
      } else if (uploadType === 'video') {
        if (!file.type.startsWith('video/')) {
          return { valid: false, error: `File "${file.name}" is not a video` };
        }
      } else if (uploadType === 'document') {
        const docTypes = [
          'application/pdf',
          'application/msword',
          'application/vnd.openxmlformats-officedocument',
          'text/plain',
          'text/csv',
        ];
        if (!docTypes.some((t) => file.type.startsWith(t))) {
          return { valid: false, error: `File "${file.name}" is not a valid document` };
        }
      }

      return { valid: true };
    },
    [maxSize, uploadType]
  );

  const uploadFile = async (uploadedFile: UploadedFile) => {
    try {
      // Update status to uploading
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id ? { ...f, status: 'uploading' as const } : f
        )
      );

      // Select upload method based on type
      let response: FileUploadResponse;
      const onProgress = (progress: number) => {
        setFiles((prev) =>
          prev.map((f) =>
            f.id === uploadedFile.id ? { ...f, progress } : f
          )
        );
      };

      switch (uploadType) {
        case 'image':
          response = await fileService.uploadImage(uploadedFile.file, folder, onProgress);
          break;
        case 'video':
          response = await fileService.uploadVideo(uploadedFile.file, folder, onProgress);
          break;
        case 'document':
          response = await fileService.uploadDocument(uploadedFile.file, folder, onProgress);
          break;
        default:
          response = await fileService.uploadFile(uploadedFile.file, folder, onProgress);
      }

      // Update status to success
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id
            ? { ...f, status: 'success' as const, progress: 100, response }
            : f
        )
      );

      return response;
    } catch (err: any) {
      const errorMessage = err?.response?.data?.detail || err?.message || 'Upload failed';
      
      // Update status to error
      setFiles((prev) =>
        prev.map((f) =>
          f.id === uploadedFile.id
            ? { ...f, status: 'error' as const, error: errorMessage }
            : f
        )
      );

      throw new Error(errorMessage);
    }
  };

  const handleFiles = useCallback(
    async (fileList: FileList | File[]) => {
      setError(null);
      const newFiles: UploadedFile[] = [];

      // Check max files limit
      const currentCount = files.length;
      const filesToAdd = Array.from(fileList).slice(0, maxFiles - currentCount);

      if (filesToAdd.length < fileList.length) {
        setError(`Maximum ${maxFiles} files allowed`);
      }

      for (const file of filesToAdd) {
        const validation = validateFile(file);
        if (!validation.valid) {
          setError(validation.error!);
          continue;
        }

        newFiles.push({
          id: generateId(),
          file,
          progress: 0,
          status: 'pending',
        });
      }

      if (newFiles.length === 0) return;

      setFiles((prev) => [...prev, ...newFiles]);

      // Upload files
      const uploadPromises = newFiles.map((f) => uploadFile(f));
      
      try {
        const responses = await Promise.allSettled(uploadPromises);
        const successfulUploads = responses
          .filter((r): r is PromiseFulfilledResult<FileUploadResponse> => r.status === 'fulfilled')
          .map((r) => r.value);

        if (successfulUploads.length > 0 && onUploadComplete) {
          onUploadComplete(successfulUploads);
        }

        const failedUploads = responses.filter((r) => r.status === 'rejected');
        if (failedUploads.length > 0 && onUploadError) {
          onUploadError(`${failedUploads.length} file(s) failed to upload`);
        }
      } catch (err: any) {
        if (onUploadError) {
          onUploadError(err.message || 'Upload failed');
        }
      }
    },
    [files.length, maxFiles, validateFile, folder, uploadType, onUploadComplete, onUploadError]
  );

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!disabled) {
      setIsDragging(true);
    }
  }, [disabled]);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragging(false);

      if (disabled) return;

      const droppedFiles = e.dataTransfer.files;
      if (droppedFiles.length > 0) {
        handleFiles(droppedFiles);
      }
    },
    [disabled, handleFiles]
  );

  const handleInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFiles = e.target.files;
      if (selectedFiles && selectedFiles.length > 0) {
        handleFiles(selectedFiles);
      }
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    },
    [handleFiles]
  );

  const removeFile = useCallback((id: string) => {
    setFiles((prev) => prev.filter((f) => f.id !== id));
  }, []);

  const clearAll = useCallback(() => {
    setFiles([]);
    setError(null);
  }, []);

  const getAcceptTypes = () => {
    switch (uploadType) {
      case 'image':
        return 'image/*';
      case 'video':
        return 'video/*';
      case 'document':
        return '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.csv';
      default:
        return accept;
    }
  };

  return (
    <Box>
      {/* Drop Zone */}
      <Paper
        elevation={isDragging ? 4 : 1}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        sx={{
          p: 3,
          textAlign: 'center',
          cursor: disabled ? 'not-allowed' : 'pointer',
          border: '2px dashed',
          borderColor: isDragging ? 'primary.main' : 'divider',
          bgcolor: isDragging ? 'action.hover' : 'background.paper',
          transition: 'all 0.2s ease',
          opacity: disabled ? 0.5 : 1,
          '&:hover': disabled
            ? {}
            : {
                borderColor: 'primary.main',
                bgcolor: 'action.hover',
              },
        }}
        onClick={() => !disabled && fileInputRef.current?.click()}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept={getAcceptTypes()}
          multiple={multiple}
          onChange={handleInputChange}
          style={{ display: 'none' }}
          disabled={disabled}
        />

        <CloudUpload sx={{ fontSize: 48, color: 'primary.main', mb: 1 }} />
        <Typography variant="h6" gutterBottom>
          {label}
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Drag and drop files here, or click to select
        </Typography>
        {helperText && (
          <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
            {helperText}
          </Typography>
        )}
        <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
          Max file size: {fileService.formatFileSize(maxSize)}
          {multiple && ` • Max files: ${maxFiles}`}
        </Typography>
      </Paper>

      {/* Error Message */}
      {error && (
        <Alert severity="error" sx={{ mt: 2 }} onClose={() => setError(null)}>
          {error}
        </Alert>
      )}

      {/* File List */}
      {files.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
            <Typography variant="subtitle2">
              {files.length} file{files.length > 1 ? 's' : ''}
            </Typography>
            <Button size="small" onClick={clearAll}>
              Clear All
            </Button>
          </Box>

          <Grid container spacing={1}>
            {files.map((uploadedFile) => (
              <Grid item xs={12} key={uploadedFile.id}>
                <Paper
                  variant="outlined"
                  sx={{
                    p: 1.5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 2,
                  }}
                >
                  {/* File Icon / Preview */}
                  <Box sx={{ flexShrink: 0 }}>
                    {showPreview && uploadedFile.file.type.startsWith('image/') ? (
                      <Box
                        component="img"
                        src={URL.createObjectURL(uploadedFile.file)}
                        alt={uploadedFile.file.name}
                        sx={{
                          width: 48,
                          height: 48,
                          objectFit: 'cover',
                          borderRadius: 1,
                        }}
                      />
                    ) : (
                      getFileIcon(uploadedFile.file.type)
                    )}
                  </Box>

                  {/* File Info */}
                  <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                    <Typography variant="body2" noWrap>
                      {uploadedFile.file.name}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {fileService.formatFileSize(uploadedFile.file.size)}
                    </Typography>

                    {/* Progress Bar */}
                    {uploadedFile.status === 'uploading' && (
                      <LinearProgress
                        variant="determinate"
                        value={uploadedFile.progress}
                        sx={{ mt: 0.5 }}
                      />
                    )}

                    {/* Error Message */}
                    {uploadedFile.status === 'error' && (
                      <Typography variant="caption" color="error">
                        {uploadedFile.error}
                      </Typography>
                    )}
                  </Box>

                  {/* Status / Actions */}
                  <Box sx={{ flexShrink: 0, display: 'flex', alignItems: 'center', gap: 1 }}>
                    {uploadedFile.status === 'uploading' && (
                      <CircularProgress size={20} />
                    )}
                    {uploadedFile.status === 'success' && (
                      <CheckCircle color="success" />
                    )}
                    {uploadedFile.status === 'error' && (
                      <ErrorIcon color="error" />
                    )}
                    <IconButton
                      size="small"
                      onClick={(e) => {
                        e.stopPropagation();
                        removeFile(uploadedFile.id);
                      }}
                    >
                      <Close fontSize="small" />
                    </IconButton>
                  </Box>
                </Paper>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

export default FileUpload;
