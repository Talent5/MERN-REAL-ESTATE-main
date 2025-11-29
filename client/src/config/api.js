// src/config/api.js
import { store } from '../redux/store';
import { signOutUserSuccess } from '../redux/user/userSlice';

export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

// Store CSRF token
let csrfToken = localStorage.getItem('csrfToken');

/**
 * Function to get a CSRF token from the server
 * @returns {Promise<string|null>} CSRF token or null if failed
 */
export const fetchCsrfToken = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/auth/csrf-token`, {
      method: 'GET',
      credentials: 'include',
    });
    
    if (!response.ok) {
      throw new Error('Failed to fetch CSRF token');
    }
    
    const data = await response.json();
    csrfToken = data.csrfToken;
    localStorage.setItem('csrfToken', csrfToken);
    return csrfToken;
  } catch (error) {
    console.error('Error fetching CSRF token:', error);
    return null;
  }
};

/**
 * Function to refresh the access token
 * @returns {Promise<boolean>} True if refresh successful, false otherwise
 */
export const refreshAccessToken = async () => {
  try {
    console.log('Attempting to refresh access token...');
    const response = await fetch(`${API_BASE_URL}/api/auth/refresh-token`, {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
      },
    });
    
    if (!response.ok) {
      console.log('Token refresh failed with status:', response.status);
      // If refresh fails, sign the user out
      store.dispatch(signOutUserSuccess());
      return false;
    }
    
    const data = await response.json();
    
    // Update CSRF token if provided
    if (data.csrfToken) {
      csrfToken = data.csrfToken;
      localStorage.setItem('csrfToken', csrfToken);
      console.log('CSRF token updated after refresh');
    }
    
    console.log('Token refresh successful');
    return true;
  } catch (error) {
    console.error('Error refreshing token:', error);
    store.dispatch(signOutUserSuccess());
    return false;
  }
};

/**
 * Enhanced request function with automatic token refresh capability
 * @param {string} url - API endpoint URL (without base URL)
 * @param {Object} options - Fetch options
 * @returns {Promise<Object>} Response data and status
 */
export const makeRequest = async (url, options = {}) => {
  // Default options
  const defaultOptions = {
    method: 'GET',
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
    },
  };

  // Add CSRF token to mutating requests if available
  if (['POST', 'PUT', 'DELETE', 'PATCH'].includes(options.method || defaultOptions.method) && csrfToken) {
    defaultOptions.headers['X-CSRF-Token'] = csrfToken;
  }

  // Merge with provided options
  const finalOptions = {
    ...defaultOptions,
    ...options,
    headers: {
      ...defaultOptions.headers,
      ...options.headers,
    },
  };

  // Full URL with API base
  const fullUrl = url.startsWith('http') ? url : `${API_BASE_URL}${url}`;

  try {
    // Make the initial request
    let response = await fetch(fullUrl, finalOptions);
    
    // If authentication error, try to refresh the token
    if (response.status === 401) {
      console.log('Access token expired, attempting refresh...');
      const refreshed = await refreshAccessToken();
      
      // If refresh successful, retry the original request with new tokens
      if (refreshed) {
        console.log('Token refreshed successfully, retrying request...');
        
        // Update CSRF token in headers if it was refreshed
        if (csrfToken && ['POST', 'PUT', 'DELETE', 'PATCH'].includes(finalOptions.method)) {
          finalOptions.headers['X-CSRF-Token'] = csrfToken;
        }
        
        // Add a small delay to ensure cookies are properly set
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Retry the original request
        response = await fetch(fullUrl, finalOptions);
        
        // If still unauthorized after refresh, log out the user
        if (response.status === 401) {
          console.log('Still unauthorized after token refresh, signing out user');
          console.log('Request details:', { 
            url: fullUrl, 
            headers: finalOptions.headers,
            cookies: document.cookie,
            credentials: finalOptions.credentials
          });
          console.log('Response headers:', [...response.headers.entries()]);
          store.dispatch(signOutUserSuccess());
          throw new Error('Authentication failed');
        }
      } else {
        console.log('Token refresh failed, user will be logged out');
        store.dispatch(signOutUserSuccess());
        throw new Error('Authentication failed');
      }
    }
    
    // Parse response
    if (!response.ok) {
      // Try to parse error response
      try {
        const errorData = await response.json();
        return { 
          ok: false, 
          status: response.status, 
          message: errorData.message || 'Request failed',
          data: errorData
        };
      } catch {
        // If error response isn't JSON
        return { 
          ok: false, 
          status: response.status, 
          message: response.statusText
        };
      }
    }
    
    // Handle successful responses
    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const data = await response.json();
      return { ok: true, status: response.status, data };
    } else {
      return { ok: true, status: response.status };
    }
  } catch (error) {
    console.error(`API request error for ${url}:`, error);
    return { 
      ok: false, 
      status: 0, 
      message: error.message || 'Network error', 
      isNetworkError: true 
    };
  }
};

// Specialized request helpers
export const get = (url, options = {}) => makeRequest(url, { ...options, method: 'GET' });

export const post = (url, data, options = {}) => makeRequest(url, { 
  ...options, 
  method: 'POST',
  body: JSON.stringify(data)
});

export const put = (url, data, options = {}) => makeRequest(url, { 
  ...options, 
  method: 'PUT',
  body: JSON.stringify(data)
});

export const del = (url, options = {}) => makeRequest(url, { ...options, method: 'DELETE' });

/**
 * Initialize API with CSRF token
 * @returns {Promise<void>}
 */
export const initializeApi = async () => {
  console.log('Initializing API...');
  if (!csrfToken) {
    console.log('No CSRF token found, fetching new one...');
    await fetchCsrfToken();
  } else {
    console.log('CSRF token already exists:', csrfToken ? 'present' : 'missing');
  }
  console.log('API initialization complete');
};