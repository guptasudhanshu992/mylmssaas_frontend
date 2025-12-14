import { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import Player from 'video.js/dist/types/player';
import 'video.js/dist/video-js.css';
import { Box, CircularProgress, Typography, Button, Alert } from '@mui/material';
import { Replay as ReplayIcon } from '@mui/icons-material';

// Custom Video.js theme overrides
const videoJsStyles = `
  .video-js-wrapper {
    position: relative;
    width: 100%;
    background: #000;
  }
  
  .video-js {
    width: 100%;
    font-family: inherit;
    position: relative;
    z-index: 1;
  }
  
  .video-js.vjs-fluid {
    padding-top: 56.25%; /* 16:9 aspect ratio */
  }
  
  .video-js .vjs-tech {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }
  
  .video-js .vjs-big-play-button {
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    border-radius: 50%;
    width: 80px;
    height: 80px;
    line-height: 80px;
    border: none;
    background-color: rgba(25, 118, 210, 0.9);
    z-index: 2;
  }
  
  .video-js .vjs-big-play-button:hover {
    background-color: rgba(25, 118, 210, 1);
  }
  
  .video-js .vjs-control-bar {
    background: linear-gradient(transparent, rgba(0,0,0,0.7));
    height: 4em;
    z-index: 2;
  }
  
  .video-js .vjs-play-progress,
  .video-js .vjs-volume-level {
    background-color: #1976d2;
  }
  
  .video-js .vjs-slider:focus {
    box-shadow: 0 0 1em #1976d2;
  }
  
  .video-js .vjs-load-progress {
    background: rgba(255, 255, 255, 0.3);
  }
  
  .video-js .vjs-load-progress div {
    background: rgba(255, 255, 255, 0.4);
  }
  
  .video-js .vjs-poster {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-size: cover;
    background-position: center;
  }
  
  .video-js .vjs-modal-dialog {
    z-index: 3;
  }
`;

export interface VideoPlayerProps {
  src: string;
  poster?: string;
  autoplay?: boolean;
  startTime?: number;
  onTimeUpdate?: (currentTime: number, duration: number) => void;
  onEnded?: () => void;
  onPlay?: () => void;
  onPause?: (currentTime: number) => void;
  onReady?: (player: Player) => void;
  onError?: (error: string) => void;
}

export default function VideoPlayer({
  src,
  poster,
  autoplay = false,
  startTime = 0,
  onTimeUpdate,
  onEnded,
  onPlay,
  onPause,
  onReady,
  onError
}: VideoPlayerProps) {
  const videoContainerRef = useRef<HTMLDivElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    // Inject custom styles
    const styleId = 'videojs-custom-styles';
    if (!document.getElementById(styleId)) {
      const style = document.createElement('style');
      style.id = styleId;
      style.textContent = videoJsStyles;
      document.head.appendChild(style);
    }
  }, []);

  useEffect(() => {
    // Make sure video.js only initializes once
    if (!videoContainerRef.current) return;

    // Create video element
    const videoElement = document.createElement('video');
    videoElement.classList.add('video-js', 'vjs-big-play-centered', 'vjs-fluid');
    videoContainerRef.current.appendChild(videoElement);

    // Initialize Video.js
    const player = videojs(videoElement, {
      controls: true,
      autoplay: autoplay,
      preload: 'auto',
      fluid: true,
      responsive: true,
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 2],
      poster: poster,
      html5: {
        vhs: {
          overrideNative: true,
          enableLowInitialPlaylist: true,
          smoothQualityChange: true,
          fastQualityChange: true,
        },
        nativeVideoTracks: false,
        nativeAudioTracks: false,
        nativeTextTracks: false,
      },
      sources: [{
        src: src,
        type: getVideoType(src)
      }],
      controlBar: {
        children: [
          'playToggle',
          'volumePanel',
          'currentTimeDisplay',
          'timeDivider',
          'durationDisplay',
          'progressControl',
          'playbackRateMenuButton',
          'pictureInPictureToggle',
          'fullscreenToggle'
        ]
      }
    });

    playerRef.current = player;

    // Event handlers
    player.on('ready', () => {
      console.log('Video.js player ready');
      setIsLoading(false);
      setError(null);
      
      // Set start time if provided
      if (startTime > 0) {
        player.currentTime(startTime);
      }
      
      onReady?.(player);
    });

    player.on('loadstart', () => {
      console.log('Video loading started');
      setIsLoading(true);
    });

    player.on('loadeddata', () => {
      console.log('Video data loaded');
      setIsLoading(false);
    });

    player.on('waiting', () => {
      setIsLoading(true);
    });

    player.on('canplay', () => {
      setIsLoading(false);
    });

    player.on('playing', () => {
      setIsLoading(false);
    });

    player.on('timeupdate', () => {
      const currentTime = player.currentTime() || 0;
      const duration = player.duration() || 0;
      onTimeUpdate?.(currentTime, duration);
    });

    player.on('ended', () => {
      console.log('Video ended');
      onEnded?.();
    });

    player.on('play', () => {
      onPlay?.();
    });

    player.on('pause', () => {
      const currentTime = player.currentTime() || 0;
      onPause?.(currentTime);
    });

    player.on('error', () => {
      const playerError = player.error();
      const errorMessages: Record<number, string> = {
        1: 'Video loading aborted',
        2: 'Network error - please check your connection',
        3: 'Video decoding failed',
        4: 'Video format not supported or file not found'
      };
      const errorMsg = playerError?.code 
        ? errorMessages[playerError.code] || `Error code: ${playerError.code}`
        : 'Unknown video error';
      
      console.error('Video.js error:', playerError);
      setError(errorMsg);
      setIsLoading(false);
      onError?.(errorMsg);
    });

    // Cleanup
    return () => {
      if (playerRef.current && !playerRef.current.isDisposed()) {
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [src, retryCount]); // Re-initialize when src changes or retry

  const handleRetry = () => {
    setError(null);
    setIsLoading(true);
    setRetryCount(prev => prev + 1);
  };

  // Get video MIME type from URL
  function getVideoType(url: string): string {
    const extension = url.split('.').pop()?.toLowerCase().split('?')[0];
    const mimeTypes: Record<string, string> = {
      'mp4': 'video/mp4',
      'webm': 'video/webm',
      'ogg': 'video/ogg',
      'ogv': 'video/ogg',
      'm3u8': 'application/x-mpegURL',
      'mpd': 'application/dash+xml',
      'mov': 'video/quicktime',
      'avi': 'video/x-msvideo',
      'mkv': 'video/x-matroska'
    };
    return mimeTypes[extension || ''] || 'video/mp4';
  }

  return (
    <Box sx={{ position: 'relative', bgcolor: 'black', width: '100%', zIndex: 1 }}>
      {/* Loading Overlay */}
      {isLoading && !error && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(0,0,0,0.7)',
            zIndex: 2,
            gap: 1
          }}
        >
          <CircularProgress size={48} sx={{ color: 'white' }} />
          <Typography variant="caption" sx={{ color: 'white' }}>
            Loading video...
          </Typography>
        </Box>
      )}

      {/* Error Overlay */}
      {error && (
        <Box
          sx={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            bgcolor: 'rgba(0,0,0,0.9)',
            zIndex: 2,
            gap: 2,
            p: 2
          }}
        >
          <Alert severity="error" sx={{ maxWidth: 400 }}>
            {error}
          </Alert>
          {retryCount < 3 && (
            <Button
              variant="contained"
              startIcon={<ReplayIcon />}
              onClick={handleRetry}
            >
              Retry ({3 - retryCount} attempts left)
            </Button>
          )}
          <Typography variant="caption" sx={{ color: 'grey.500', textAlign: 'center', maxWidth: 400 }}>
            If the problem persists, try refreshing the page or contact support.
          </Typography>
        </Box>
      )}

      {/* Video Container */}
      <Box
        ref={videoContainerRef}
        className="video-js-wrapper"
        sx={{
          width: '100%',
          position: 'relative',
        }}
      />
    </Box>
  );
}
