import api from './api';

export const getStudentDashboard = () => api.get('/dashboard/student');
