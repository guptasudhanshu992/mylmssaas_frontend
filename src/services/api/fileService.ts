/**
 * File Upload Service
 * 
 * Provides methods for uploading and managing files via Cloudflare R2 storage.
 */

import { apiClient } from './apiClient';

export interface FileUploadResponse {
  success: boolean;
  key: string;
  url: string;
  size: number;
  content_type: string | null;
  filename: string | null;
  file_type: string;
}

export interface FileInfo {
  key: string;
  size: number;
  content_type: string;
  url: string;
  last_modified?: string;
  etag?: string;
}

export interface FileListResponse {
  files: FileInfo[];
  is_truncated: boolean;
  next_token: string | null;
  key_count: number;
}

export interface PresignedUrlResponse {
  url: string;
  expires_in: number;
  key: string;
}

export interface StorageStatus {
  configured: boolean;
  public_url: string | null;
}

class FileService {
  /**
   * Check storage service status
   */
  async getStorageStatus(): Promise<StorageStatus> {
    return apiClient.get<StorageStatus>('/files/status');
  }

  /**
   * Upload a single file
   */
  async uploadFile(
    file: File,
    folder?: string,
    onProgress?: (progress: number) => void
  ): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) {
      formData.append('folder', folder);
    }

    return apiClient.post<FileUploadResponse>('/files/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }

  /**
   * Upload an image file
   */
  async uploadImage(
    file: File,
    folder?: string,
    onProgress?: (progress: number) => void
  ): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) {
      formData.append('folder', folder);
    }

    return apiClient.post<FileUploadResponse>('/files/upload/image', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }

  /**
   * Upload a video file
   */
  async uploadVideo(
    file: File,
    folder?: string,
    onProgress?: (progress: number) => void
  ): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) {
      formData.append('folder', folder);
    }

    return apiClient.post<FileUploadResponse>('/files/upload/video', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }

  /**
   * Upload a document file
   */
  async uploadDocument(
    file: File,
    folder?: string,
    onProgress?: (progress: number) => void
  ): Promise<FileUploadResponse> {
    const formData = new FormData();
    formData.append('file', file);
    if (folder) {
      formData.append('folder', folder);
    }

    return apiClient.post<FileUploadResponse>('/files/upload/document', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }

  /**
   * Upload multiple files
   */
  async uploadMultipleFiles(
    files: File[],
    folder?: string,
    onProgress?: (progress: number) => void
  ): Promise<FileUploadResponse[]> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append('files', file);
    });
    if (folder) {
      formData.append('folder', folder);
    }

    return apiClient.post<FileUploadResponse[]>('/files/upload/multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (onProgress && progressEvent.total) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
  }

  /**
   * Upload file from URL
   */
  async uploadFromUrl(url: string, folder?: string): Promise<FileUploadResponse> {
    return apiClient.post<FileUploadResponse>('/files/upload-from-url', {
      url,
      folder,
    });
  }

  /**
   * Get file information
   */
  async getFileInfo(key: string): Promise<FileInfo> {
    return apiClient.get<FileInfo>(`/files/info/${encodeURIComponent(key)}`);
  }

  /**
   * List files
   */
  async listFiles(
    prefix?: string,
    maxKeys: number = 100,
    continuationToken?: string
  ): Promise<FileListResponse> {
    const params = new URLSearchParams();
    if (prefix) params.append('prefix', prefix);
    params.append('max_keys', maxKeys.toString());
    if (continuationToken) params.append('continuation_token', continuationToken);

    return apiClient.get<FileListResponse>(`/files/list?${params.toString()}`);
  }

  /**
   * Get presigned URL for temporary access
   */
  async getPresignedUrl(
    key: string,
    expiresIn: number = 3600,
    method: 'get_object' | 'put_object' = 'get_object'
  ): Promise<PresignedUrlResponse> {
    return apiClient.post<PresignedUrlResponse>('/files/presigned-url', {
      key,
      expires_in: expiresIn,
      method,
    });
  }

  /**
   * Delete a file
   */
  async deleteFile(key: string): Promise<{ success: boolean; deleted: string }> {
    return apiClient.delete(`/files/${encodeURIComponent(key)}`);
  }

  /**
   * Delete multiple files
   */
  async deleteMultipleFiles(keys: string[]): Promise<{ deleted: string[]; failed: string[] }> {
    return apiClient.post('/files/delete-multiple', keys);
  }

  /**
   * Check if file exists
   */
  async fileExists(key: string): Promise<{ key: string; exists: boolean }> {
    return apiClient.get(`/files/exists/${encodeURIComponent(key)}`);
  }

  /**
   * Helper to determine file type from MIME type
   */
  getFileTypeFromMime(mimeType: string): string {
    if (mimeType.startsWith('image/')) return 'image';
    if (mimeType.startsWith('video/')) return 'video';
    if (mimeType.startsWith('audio/')) return 'audio';
    if (
      mimeType === 'application/pdf' ||
      mimeType.includes('document') ||
      mimeType.includes('spreadsheet') ||
      mimeType.includes('presentation') ||
      mimeType === 'text/plain' ||
      mimeType === 'text/csv'
    ) {
      return 'document';
    }
    return 'other';
  }

  /**
   * Format file size for display
   */
  formatFileSize(bytes: number): string {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  /**
   * Validate file before upload
   */
  validateFile(
    file: File,
    options: {
      maxSize?: number;
      allowedTypes?: string[];
      allowedExtensions?: string[];
    } = {}
  ): { valid: boolean; error?: string } {
    const { maxSize, allowedTypes, allowedExtensions } = options;

    // Check file size
    if (maxSize && file.size > maxSize) {
      return {
        valid: false,
        error: `File size exceeds maximum allowed size of ${this.formatFileSize(maxSize)}`,
      };
    }

    // Check MIME type
    if (allowedTypes && allowedTypes.length > 0) {
      if (!allowedTypes.includes(file.type)) {
        return {
          valid: false,
          error: `File type "${file.type}" is not allowed. Allowed types: ${allowedTypes.join(', ')}`,
        };
      }
    }

    // Check file extension
    if (allowedExtensions && allowedExtensions.length > 0) {
      const ext = file.name.split('.').pop()?.toLowerCase();
      if (!ext || !allowedExtensions.includes(ext)) {
        return {
          valid: false,
          error: `File extension ".${ext}" is not allowed. Allowed extensions: ${allowedExtensions.join(', ')}`,
        };
      }
    }

    return { valid: true };
  }
}

export const fileService = new FileService();
