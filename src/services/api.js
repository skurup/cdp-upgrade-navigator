// API service layer for communicating with the Python backend

const API_BASE = '/api';

class ApiService {
  async request(endpoint, options = {}) {
    const url = `${API_BASE}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Get compatibility data
  async getCompatibilityData() {
    return this.request('/compatibility');
  }

  // Calculate upgrade paths
  async calculatePaths(profile) {
    return this.request('/paths', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  }

  // Get family versions
  async getFamilyVersions(family) {
    return this.request(`/family-versions/${family}`);
  }

  // Get family manager
  async getFamilyManager(family) {
    return this.request(`/family-manager/${family}`);
  }

  // Get current CM list
  async getCurrentCMList(profile) {
    return this.request('/current-cm-list', {
      method: 'POST',
      body: JSON.stringify(profile),
    });
  }

  // Choose target CM
  async chooseTargetCM(profile, targetRuntime) {
    return this.request('/choose-target-cm', {
      method: 'POST',
      body: JSON.stringify({ profile, targetRuntime }),
    });
  }

  // Normalize OS
  async normalizeOS(name, version) {
    return this.request('/normalize-os', {
      method: 'POST',
      body: JSON.stringify({ name, version }),
    });
  }

  // Compare runtime versions
  async compareRuntime(current, target) {
    return this.request('/compare-runtime', {
      method: 'POST',
      body: JSON.stringify({ current, target }),
    });
  }

  // Find in-place upgrade path
  async findInplacePath(fromRuntime, toRuntime) {
    return this.request('/find-inplace-path', {
      method: 'POST',
      body: JSON.stringify({ fromRuntime, toRuntime }),
    });
  }
}

export const apiService = new ApiService();
export default apiService;

