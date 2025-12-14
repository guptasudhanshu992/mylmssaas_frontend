/**
 * SCORM Player Component
 * Renders SCORM content in an iframe and manages SCORM API communication.
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  LinearProgress,
  IconButton,
  Tooltip,
  Chip,
  Alert,
  CircularProgress,
  Button,
} from '@mui/material';
import {
  Fullscreen as FullscreenIcon,
  FullscreenExit as FullscreenExitIcon,
  Refresh as RefreshIcon,
  Close as CloseIcon,
  CheckCircle as CompleteIcon,
  PlayArrow as PlayIcon,
} from '@mui/icons-material';
import { attachScormApi, detachScormApi } from '../../services/scormApi';

const ScormPlayer = ({
  lessonId,
  scormUrl,
  scormVersion = '1.2',
  title = 'SCORM Content',
  onComplete,
  onProgress,
  onClose,
  height = '600px',
}) => {
  const iframeRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('not started');
  const [scormApi, setScormApi] = useState(null);
  const [isInitialized, setIsInitialized] = useState(false);
  const containerRef = useRef(null);

  // Initialize SCORM API
  useEffect(() => {
    const api = attachScormApi(lessonId, scormVersion);
    setScormApi(api);

    // Initialize the API
    const initApi = async () => {
      try {
        await api.LMSInitialize('');
        setIsInitialized(true);
        setStatus('in progress');
      } catch (err) {
        console.error('Failed to initialize SCORM API:', err);
        setError('Failed to initialize SCORM session');
      }
    };

    initApi();

    // Cleanup
    return () => {
      if (api && api.isInitialized()) {
        api.LMSFinish('');
      }
      detachScormApi();
    };
  }, [lessonId, scormVersion]);

  // Monitor SCORM progress
  useEffect(() => {
    if (!scormApi || !isInitialized) return;

    const checkProgress = async () => {
      const cmiData = scormApi.getCmiData();
      
      // Check lesson status
      const lessonStatus = cmiData['cmi.core.lesson_status'] || 
                          cmiData['cmi.completion_status'] || 
                          'not attempted';
      
      // Check success status (SCORM 2004)
      const successStatus = cmiData['cmi.success_status'];
      
      // Calculate progress
      let newProgress = 0;
      const progressMeasure = cmiData['cmi.progress_measure'];
      
      if (progressMeasure) {
        newProgress = parseFloat(progressMeasure) * 100;
      } else {
        // Estimate based on status
        switch (lessonStatus) {
          case 'not attempted':
            newProgress = 0;
            break;
          case 'incomplete':
          case 'browsed':
            newProgress = 50;
            break;
          case 'completed':
          case 'passed':
          case 'failed':
            newProgress = 100;
            break;
          default:
            newProgress = 25;
        }
      }

      setProgress(newProgress);
      setStatus(lessonStatus);

      if (onProgress) {
        onProgress({
          progress: newProgress,
          status: lessonStatus,
          successStatus,
          cmiData
        });
      }

      // Check completion
      if (lessonStatus === 'completed' || lessonStatus === 'passed') {
        if (onComplete) {
          const score = cmiData['cmi.core.score.raw'] || 
                       cmiData['cmi.score.raw'] || 
                       cmiData['cmi.score.scaled'];
          onComplete({
            status: lessonStatus,
            score: score ? parseFloat(score) : null,
            successStatus
          });
        }
      }
    };

    // Check periodically
    const interval = setInterval(checkProgress, 3000);
    checkProgress(); // Initial check

    return () => clearInterval(interval);
  }, [scormApi, isInitialized, onProgress, onComplete]);

  // Handle iframe load
  const handleIframeLoad = useCallback(() => {
    setLoading(false);
  }, []);

  // Handle iframe error
  const handleIframeError = useCallback(() => {
    setLoading(false);
    setError('Failed to load SCORM content');
  }, []);

  // Toggle fullscreen
  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;

    if (!isFullscreen) {
      if (containerRef.current.requestFullscreen) {
        containerRef.current.requestFullscreen();
      } else if (containerRef.current.webkitRequestFullscreen) {
        containerRef.current.webkitRequestFullscreen();
      } else if (containerRef.current.msRequestFullscreen) {
        containerRef.current.msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitExitFullscreen();
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    }
  }, [isFullscreen]);

  // Listen for fullscreen changes
  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullscreenChange);
    document.addEventListener('msfullscreenchange', handleFullscreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullscreenChange);
      document.removeEventListener('msfullscreenchange', handleFullscreenChange);
    };
  }, []);

  // Reload content
  const handleReload = useCallback(() => {
    if (iframeRef.current) {
      setLoading(true);
      iframeRef.current.src = scormUrl;
    }
  }, [scormUrl]);

  // Handle close
  const handleClose = useCallback(async () => {
    if (scormApi && scormApi.isInitialized()) {
      await scormApi.LMSCommit('');
      await scormApi.LMSFinish('');
    }
    if (onClose) {
      onClose();
    }
  }, [scormApi, onClose]);

  // Get status color
  const getStatusColor = () => {
    switch (status) {
      case 'completed':
      case 'passed':
        return 'success';
      case 'failed':
        return 'error';
      case 'incomplete':
      case 'browsed':
        return 'warning';
      default:
        return 'default';
    }
  };

  // Get status label
  const getStatusLabel = () => {
    switch (status) {
      case 'not attempted':
        return 'Not Started';
      case 'incomplete':
        return 'In Progress';
      case 'browsed':
        return 'Browsed';
      case 'completed':
        return 'Completed';
      case 'passed':
        return 'Passed';
      case 'failed':
        return 'Failed';
      default:
        return status;
    }
  };

  if (error) {
    return (
      <Paper sx={{ p: 4, textAlign: 'center' }}>
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
        <Button
          variant="contained"
          startIcon={<RefreshIcon />}
          onClick={handleReload}
        >
          Try Again
        </Button>
      </Paper>
    );
  }

  return (
    <Paper
      ref={containerRef}
      elevation={3}
      sx={{
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        height: isFullscreen ? '100vh' : 'auto',
        bgcolor: 'background.paper',
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          borderBottom: 1,
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Typography variant="subtitle1" fontWeight={600}>
            {title}
          </Typography>
          <Chip
            label={getStatusLabel()}
            color={getStatusColor()}
            size="small"
            icon={status === 'completed' || status === 'passed' ? <CompleteIcon /> : <PlayIcon />}
          />
          <Chip
            label={`SCORM ${scormVersion}`}
            size="small"
            variant="outlined"
          />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <Tooltip title="Reload">
            <IconButton size="small" onClick={handleReload}>
              <RefreshIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}>
            <IconButton size="small" onClick={toggleFullscreen}>
              {isFullscreen ? <FullscreenExitIcon /> : <FullscreenIcon />}
            </IconButton>
          </Tooltip>
          {onClose && (
            <Tooltip title="Close">
              <IconButton size="small" onClick={handleClose}>
                <CloseIcon />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </Box>

      {/* Progress Bar */}
      <LinearProgress
        variant="determinate"
        value={progress}
        sx={{
          height: 4,
          '& .MuiLinearProgress-bar': {
            bgcolor: progress >= 100 ? 'success.main' : 'primary.main',
          },
        }}
      />

      {/* Content */}
      <Box
        sx={{
          position: 'relative',
          flex: 1,
          height: isFullscreen ? 'calc(100vh - 60px)' : height,
        }}
      >
        {loading && (
          <Box
            sx={{
              position: 'absolute',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              bgcolor: 'background.paper',
              zIndex: 1,
            }}
          >
            <Box sx={{ textAlign: 'center' }}>
              <CircularProgress sx={{ mb: 2 }} />
              <Typography color="text.secondary">
                Loading SCORM content...
              </Typography>
            </Box>
          </Box>
        )}
        
        <iframe
          ref={iframeRef}
          src={scormUrl}
          title={title}
          onLoad={handleIframeLoad}
          onError={handleIframeError}
          style={{
            width: '100%',
            height: '100%',
            border: 'none',
            display: loading ? 'none' : 'block',
          }}
          sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-modals"
        />
      </Box>

      {/* Footer with progress info */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          px: 2,
          py: 1,
          borderTop: 1,
          borderColor: 'divider',
          bgcolor: 'grey.50',
        }}
      >
        <Typography variant="caption" color="text.secondary">
          Progress: {Math.round(progress)}%
        </Typography>
        <Typography variant="caption" color="text.secondary">
          {isInitialized ? 'Connected to LMS' : 'Connecting...'}
        </Typography>
      </Box>
    </Paper>
  );
};

export default ScormPlayer;
