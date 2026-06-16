import api from './api';

export const getAdminStats = () => api.get('/admin/stats');
export const approveEvent = (id, status) => api.put(`/admin/events/${id}/approve`, { status });
export const approveCampaign = (id, status) => api.put(`/admin/campaigns/${id}/approve`, { status });
export const deleteContent = (type, id) => api.delete(`/admin/content/${type}/${id}`);
