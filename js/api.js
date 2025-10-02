// API Configuration
const API_BASE_URL = window.location.origin + '/api';

// API Helper Functions
class API {
  static async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers
      },
      ...options
    };

    // Add auth token if available
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Request failed');
      }

      return data;
    } catch (error) {
      console.error('API Error:', error);
      throw error;
    }
  }

  // Submissions API
  static async getSubmissions(page = 1, limit = 10, status = 'all', search = '') {
    const params = new URLSearchParams({
      page: page.toString(),
      limit: limit.toString(),
      ...(status !== 'all' && { status }),
      ...(search && { search })
    });
    return this.request(`/submissions?${params}`);
  }

  static async getSubmission(id) {
    return this.request(`/submissions/${id}`);
  }

  static async createSubmission(submissionData) {
    return this.request('/submissions', {
      method: 'POST',
      body: JSON.stringify(submissionData)
    });
  }

  static async updateSubmissionStatus(id, status, adminNotes = '') {
    return this.request(`/submissions/${id}/status`, {
      method: 'PUT',
      body: JSON.stringify({ status, adminNotes })
    });
  }

  static async updateSubmission(id, data) {
    return this.request(`/submissions/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    });
  }

  static async deleteSubmission(id) {
    return this.request(`/submissions/${id}`, {
      method: 'DELETE'
    });
  }

  static async getSubmissionStats() {
    return this.request('/submissions/stats/overview');
  }

  // File Upload API
  static async uploadFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    const token = localStorage.getItem('adminToken');
    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/upload/single`, {
      method: 'POST',
      headers,
      body: formData
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }

    return data;
  }

  static async uploadMultipleFiles(files) {
    const formData = new FormData();
    files.forEach(file => {
      formData.append('files', file);
    });

    const token = localStorage.getItem('adminToken');
    const headers = {};
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(`${API_BASE_URL}/upload/multiple`, {
      method: 'POST',
      headers,
      body: formData
    });

    const data = await response.json();
    if (!response.ok) {
      throw new Error(data.error || 'Upload failed');
    }

    return data;
  }

  static async deleteFile(publicId) {
    return this.request(`/upload/${publicId}`, {
      method: 'DELETE'
    });
  }

  // Admin API
  static async adminLogin(email, password) {
    return this.request('/admin/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    });
  }

  static async getAdminProfile() {
    return this.request('/admin/profile');
  }

  static async changePassword(currentPassword, newPassword) {
    return this.request('/admin/change-password', {
      method: 'PUT',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  }

  static async adminLogout() {
    return this.request('/admin/logout', {
      method: 'POST'
    });
  }

  // Health check
  static async healthCheck() {
    return this.request('/health');
  }
}

// Export for use in other scripts
window.API = API;
