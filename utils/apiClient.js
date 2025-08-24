'use client';

/**
 * API Client utility for making authenticated requests
 * Automatically adds JWT token to requests and handles 401 responses
 */

class ApiClient {
  constructor() {
    this.baseURL = '';
  }

  /**
   * Get JWT token from localStorage
   * @returns {string|null} JWT token or null if not found
   */
  getToken() {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('token');
    }
    return null;
  }

  /**
   * Handle 401 Unauthorized responses by redirecting to login
   */
  handleUnauthorized() {
    if (typeof window !== 'undefined') {
      // Clear invalid token
      localStorage.removeItem('token');
      // Redirect to login page
      window.location.href = '/login';
    }
  }

  /**
   * Make an authenticated API request
   * @param {string} url - API endpoint URL
   * @param {Object} options - Fetch options
   * @returns {Promise<Response>} Fetch response
   */
  async request(url, options = {}) {
    const token = this.getToken();
    
    // Prepare headers
    const headers = {
      'Content-Type': 'application/json',
      ...options.headers,
    };

    // Add Authorization header if token exists
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    try {
      // Add timeout to prevent hanging requests
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout

      // Make the request
      const response = await fetch(url, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      // Handle 401 Unauthorized responses
      if (response.status === 401) {
        this.handleUnauthorized();
        throw new Error('Unauthorized - redirecting to login');
      }

      return response;
    } catch (error) {
      // Re-throw network errors with more context
      if (error.name === 'AbortError') {
        throw new Error('Request timed out. Please check your connection and try again.');
      } else if (error.name === 'TypeError' && error.message.includes('fetch')) {
        throw new Error('Network error. Please check your internet connection.');
      } else {
        throw error;
      }
    }
  }

  /**
   * Make a GET request
   * @param {string} url - API endpoint URL
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Response>} Fetch response
   */
  async get(url, options = {}) {
    return this.request(url, {
      ...options,
      method: 'GET',
    });
  }

  /**
   * Make a POST request
   * @param {string} url - API endpoint URL
   * @param {Object} data - Request body data
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Response>} Fetch response
   */
  async post(url, data, options = {}) {
    return this.request(url, {
      ...options,
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  /**
   * Make a PUT request
   * @param {string} url - API endpoint URL
   * @param {Object} data - Request body data
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Response>} Fetch response
   */
  async put(url, data, options = {}) {
    return this.request(url, {
      ...options,
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  /**
   * Make a DELETE request
   * @param {string} url - API endpoint URL
   * @param {Object} options - Additional fetch options
   * @returns {Promise<Response>} Fetch response
   */
  async delete(url, options = {}) {
    return this.request(url, {
      ...options,
      method: 'DELETE',
    });
  }
}

// Create and export a singleton instance
const apiClient = new ApiClient();
export default apiClient;