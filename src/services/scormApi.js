/**
 * SCORM API Adapter
 * Implements the SCORM 1.2 and 2004 Runtime API for communication with LMS backend.
 * This adapter bridges SCORM content with the LMS SCORM service.
 */

import apiClient from './apiClient';

class ScormApiAdapter {
  constructor(lessonId, scormVersion = '1.2') {
    this.lessonId = lessonId;
    this.scormVersion = scormVersion;
    this.initialized = false;
    this.finished = false;
    this.cmiData = {};
    this.lastError = '0';
    this.diagnosticMessage = '';
    
    // Bind methods for SCORM content access
    this.LMSInitialize = this.LMSInitialize.bind(this);
    this.LMSFinish = this.LMSFinish.bind(this);
    this.LMSGetValue = this.LMSGetValue.bind(this);
    this.LMSSetValue = this.LMSSetValue.bind(this);
    this.LMSCommit = this.LMSCommit.bind(this);
    this.LMSGetLastError = this.LMSGetLastError.bind(this);
    this.LMSGetErrorString = this.LMSGetErrorString.bind(this);
    this.LMSGetDiagnostic = this.LMSGetDiagnostic.bind(this);
    
    // SCORM 2004 aliases
    this.Initialize = this.LMSInitialize;
    this.Terminate = this.LMSFinish;
    this.GetValue = this.LMSGetValue;
    this.SetValue = this.LMSSetValue;
    this.Commit = this.LMSCommit;
    this.GetLastError = this.LMSGetLastError;
    this.GetErrorString = this.LMSGetErrorString;
    this.GetDiagnostic = this.LMSGetDiagnostic;
  }

  /**
   * LMSInitialize - Initialize the SCORM session
   */
  async LMSInitialize(param = '') {
    if (this.initialized) {
      this.lastError = '101';
      return 'false';
    }

    try {
      const response = await apiClient.post('/courses/scorm/initialize', {
        lesson_id: this.lessonId,
        scorm_version: this.scormVersion
      });

      if (response.success) {
        this.initialized = true;
        this.cmiData = response.cmi_data || {};
        this.lastError = '0';
        return 'true';
      } else {
        this.lastError = response.error_code || '101';
        return 'false';
      }
    } catch (error) {
      console.error('SCORM Initialize error:', error);
      this.lastError = '101';
      this.diagnosticMessage = error.message;
      return 'false';
    }
  }

  /**
   * LMSFinish - End the SCORM session
   */
  async LMSFinish(param = '') {
    if (!this.initialized) {
      this.lastError = '301';
      return 'false';
    }

    if (this.finished) {
      this.lastError = '101';
      return 'false';
    }

    try {
      const response = await apiClient.post('/courses/scorm/finish', {
        lesson_id: this.lessonId
      });

      if (response.success) {
        this.finished = true;
        this.initialized = false;
        this.lastError = '0';
        return 'true';
      } else {
        this.lastError = response.error_code || '101';
        return 'false';
      }
    } catch (error) {
      console.error('SCORM Finish error:', error);
      this.lastError = '101';
      this.diagnosticMessage = error.message;
      return 'false';
    }
  }

  /**
   * LMSGetValue - Get a CMI data element value
   */
  async LMSGetValue(element) {
    if (!this.initialized) {
      this.lastError = '301';
      return '';
    }

    // Check local cache first
    if (element in this.cmiData) {
      this.lastError = '0';
      return String(this.cmiData[element]);
    }

    try {
      const response = await apiClient.post('/courses/scorm/get-value', {
        lesson_id: this.lessonId,
        element: element
      });

      if (response.success) {
        this.cmiData[element] = response.value;
        this.lastError = '0';
        return String(response.value || '');
      } else {
        this.lastError = response.error_code || '401';
        return '';
      }
    } catch (error) {
      console.error('SCORM GetValue error:', error);
      this.lastError = '101';
      this.diagnosticMessage = error.message;
      return '';
    }
  }

  /**
   * LMSSetValue - Set a CMI data element value
   */
  async LMSSetValue(element, value) {
    if (!this.initialized) {
      this.lastError = '301';
      return 'false';
    }

    // Update local cache
    this.cmiData[element] = value;

    try {
      const response = await apiClient.post('/courses/scorm/set-value', {
        lesson_id: this.lessonId,
        element: element,
        value: String(value)
      });

      if (response.success) {
        this.lastError = '0';
        return 'true';
      } else {
        this.lastError = response.error_code || '402';
        return 'false';
      }
    } catch (error) {
      console.error('SCORM SetValue error:', error);
      this.lastError = '101';
      this.diagnosticMessage = error.message;
      return 'false';
    }
  }

  /**
   * LMSCommit - Persist data to server
   */
  async LMSCommit(param = '') {
    if (!this.initialized) {
      this.lastError = '301';
      return 'false';
    }

    try {
      const response = await apiClient.post('/courses/scorm/commit', {
        lesson_id: this.lessonId
      });

      if (response.success) {
        this.lastError = '0';
        return 'true';
      } else {
        this.lastError = response.error_code || '101';
        return 'false';
      }
    } catch (error) {
      console.error('SCORM Commit error:', error);
      this.lastError = '101';
      this.diagnosticMessage = error.message;
      return 'false';
    }
  }

  /**
   * LMSGetLastError - Get the last error code
   */
  LMSGetLastError() {
    return this.lastError;
  }

  /**
   * LMSGetErrorString - Get error message for error code
   */
  LMSGetErrorString(errorCode) {
    const errors = {
      '0': 'No error',
      '101': 'General exception',
      '201': 'Invalid argument error',
      '202': 'Element cannot have children',
      '203': 'Element not an array',
      '301': 'Not initialized',
      '401': 'Not implemented error',
      '402': 'Invalid set value',
      '403': 'Element is read-only',
      '404': 'Element is write-only',
      '405': 'Incorrect data type'
    };
    return errors[errorCode] || 'Unknown error';
  }

  /**
   * LMSGetDiagnostic - Get diagnostic information
   */
  LMSGetDiagnostic(errorCode) {
    return this.diagnosticMessage || this.LMSGetErrorString(errorCode || this.lastError);
  }

  /**
   * Helper: Get current CMI data
   */
  getCmiData() {
    return { ...this.cmiData };
  }

  /**
   * Helper: Check if initialized
   */
  isInitialized() {
    return this.initialized;
  }

  /**
   * Helper: Check if finished
   */
  isFinished() {
    return this.finished;
  }
}

/**
 * Create and attach SCORM API to window object
 * SCORM content expects to find the API at window.API (1.2) or window.API_1484_11 (2004)
 */
export function attachScormApi(lessonId, scormVersion = '1.2') {
  const api = new ScormApiAdapter(lessonId, scormVersion);
  
  // Create synchronous wrappers for async methods
  // SCORM content expects synchronous responses
  const syncWrapper = {
    _api: api,
    _pendingOperations: [],
    
    LMSInitialize: function(param) {
      api.LMSInitialize(param);
      return 'true'; // Optimistic response
    },
    
    LMSFinish: function(param) {
      api.LMSFinish(param);
      return 'true';
    },
    
    LMSGetValue: function(element) {
      // Return cached value immediately, async fetch in background
      if (element in api.cmiData) {
        return String(api.cmiData[element]);
      }
      api.LMSGetValue(element);
      return '';
    },
    
    LMSSetValue: function(element, value) {
      api.cmiData[element] = value;
      api.LMSSetValue(element, value); // Async persist
      return 'true';
    },
    
    LMSCommit: function(param) {
      api.LMSCommit(param);
      return 'true';
    },
    
    LMSGetLastError: function() {
      return api.LMSGetLastError();
    },
    
    LMSGetErrorString: function(errorCode) {
      return api.LMSGetErrorString(errorCode);
    },
    
    LMSGetDiagnostic: function(errorCode) {
      return api.LMSGetDiagnostic(errorCode);
    },
    
    // SCORM 2004 aliases
    Initialize: function(param) { return this.LMSInitialize(param); },
    Terminate: function(param) { return this.LMSFinish(param); },
    GetValue: function(element) { return this.LMSGetValue(element); },
    SetValue: function(element, value) { return this.LMSSetValue(element, value); },
    Commit: function(param) { return this.LMSCommit(param); },
    GetLastError: function() { return this.LMSGetLastError(); },
    GetErrorString: function(code) { return this.LMSGetErrorString(code); },
    GetDiagnostic: function(code) { return this.LMSGetDiagnostic(code); }
  };
  
  // Attach to window for SCORM 1.2
  window.API = syncWrapper;
  
  // Attach to window for SCORM 2004
  window.API_1484_11 = syncWrapper;
  
  return api;
}

/**
 * Remove SCORM API from window
 */
export function detachScormApi() {
  delete window.API;
  delete window.API_1484_11;
}

export default ScormApiAdapter;
