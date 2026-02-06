import axios from 'axios';

const API_URL = `${process.env.REACT_APP_BACKEND_URL}/api`;

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth
export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  register: (data) => api.post('/auth/register', data),
  getMe: () => api.get('/auth/me'),
};

// Organizations
export const orgAPI = {
  list: () => api.get('/organizations'),
  get: (id) => api.get(`/organizations/${id}`),
  create: (data) => api.post('/organizations', data),
};

// ============================================================
// AI SYSTEMS (Unified Model) - Primary API for all modules
// ============================================================
export const aiSystemAPI = {
  // CRUD
  list: (params) => api.get('/ai-systems', { params }),
  get: (id) => api.get(`/ai-systems/${id}`),
  create: (data) => api.post('/ai-systems', data),
  update: (id, data) => api.put(`/ai-systems/${id}`, data),
  patch: (id, data) => api.patch(`/ai-systems/${id}`, data),
  delete: (id) => api.delete(`/ai-systems/${id}`),
  
  // Classification
  classify: (id, answers) => api.post(`/ai-systems/${id}/classify`, answers),
  getClassification: (id) => api.get(`/ai-systems/${id}/classification`),
  
  // Documentation
  updateDocumentation: (id, data) => api.post(`/ai-systems/${id}/documentation`, data),
  getDocumentationStatus: (id) => api.get(`/ai-systems/${id}/documentation/status`),
  
  // PDF Generation
  downloadPdf: (id) => api.get(`/ai-systems/${id}/pdf`, { responseType: 'blob' }),
  
  // ============ MODULAR ENTITIES ============
  // Models
  addModel: (systemId, data) => api.post(`/ai-systems/${systemId}/models`, data),
  updateModel: (systemId, modelId, data) => api.put(`/ai-systems/${systemId}/models/${modelId}`, data),
  deleteModel: (systemId, modelId) => api.delete(`/ai-systems/${systemId}/models/${modelId}`),
  
  // Datasets
  addDataset: (systemId, data) => api.post(`/ai-systems/${systemId}/datasets`, data),
  updateDataset: (systemId, datasetId, data) => api.put(`/ai-systems/${systemId}/datasets/${datasetId}`, data),
  deleteDataset: (systemId, datasetId) => api.delete(`/ai-systems/${systemId}/datasets/${datasetId}`),
  
  // Metrics
  addMetric: (systemId, data) => api.post(`/ai-systems/${systemId}/metrics`, data),
  updateMetric: (systemId, metricId, data) => api.put(`/ai-systems/${systemId}/metrics/${metricId}`, data),
  deleteMetric: (systemId, metricId) => api.delete(`/ai-systems/${systemId}/metrics/${metricId}`),
  
  // Tests
  addTest: (systemId, data) => api.post(`/ai-systems/${systemId}/tests`, data),
  updateTest: (systemId, testId, data) => api.put(`/ai-systems/${systemId}/tests/${testId}`, data),
  deleteTest: (systemId, testId) => api.delete(`/ai-systems/${systemId}/tests/${testId}`),
  
  // Components
  addSoftwareComponent: (systemId, data) => api.post(`/ai-systems/${systemId}/components/software`, data),
  addHardwareComponent: (systemId, data) => api.post(`/ai-systems/${systemId}/components/hardware`, data),
  addExternalSystem: (systemId, data) => api.post(`/ai-systems/${systemId}/components/external`, data),
  
  // Vulnerabilities
  addVulnerability: (systemId, data) => api.post(`/ai-systems/${systemId}/vulnerabilities`, data),
  
  // Standards
  addStandard: (systemId, data) => api.post(`/ai-systems/${systemId}/standards`, data),
  
  // Links/Relations
  linkModelToDataset: (systemId, modelId, datasetId) => 
    api.post(`/ai-systems/${systemId}/models/${modelId}/datasets/${datasetId}`),
  linkTestToDataset: (systemId, testId, datasetId) => 
    api.post(`/ai-systems/${systemId}/tests/${testId}/datasets/${datasetId}`),
  linkTestToMetric: (systemId, testId, metricId) => 
    api.post(`/ai-systems/${systemId}/tests/${testId}/metrics/${metricId}`),
};

// Legacy Use Cases API (kept for backward compatibility)
export const useCaseAPI = {
  list: (params) => api.get('/use-cases', { params }),
  get: (id) => api.get(`/use-cases/${id}`),
  create: (data) => api.post('/use-cases', data),
  update: (id, data) => api.put(`/use-cases/${id}`, data),
  delete: (id) => api.delete(`/use-cases/${id}`),
};

// Normative Classification
export const normativeAPI = {
  getQuestionnaire: () => api.get('/normative/questionnaire'),
  getQuestion: (id) => api.get(`/normative/question/${id}`),
  getNextQuestion: (currentId, answer) => api.post('/normative/next-question', null, { 
    params: { current_question_id: currentId, answer } 
  }),
  classify: (data) => api.post('/normative/classify', data),
  getClassification: (useCaseId) => api.get(`/normative/classification/${useCaseId}`),
  getRiskLevels: () => api.get('/normative/risk-levels'),
};

// Risk Assessment
export const riskAPI = {
  list: () => api.get('/risk-assessments'),
  get: (id) => api.get(`/risk-assessments/${id}`),
  getByUseCase: (useCaseId) => api.get(`/risk-assessments/use-case/${useCaseId}`),
  create: (data) => api.post('/risk-assessments', data),
};

// Documents
export const docAPI = {
  list: (useCaseId) => api.get('/documents', { params: { use_case_id: useCaseId } }),
  get: (id) => api.get(`/documents/${id}`),
  create: (data) => api.post('/documents', data),
  generate: (data) => api.post('/documents/generate', data),
};

// Dashboard
export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
};

// Audit Logs
export const auditAPI = {
  list: (params) => api.get('/audit-logs', { params }),
};

// Users
export const userAPI = {
  list: () => api.get('/users'),
  assignOrg: (userId, orgId) => api.put(`/users/${userId}/organization?org_id=${orgId}`),
};

export default api;
