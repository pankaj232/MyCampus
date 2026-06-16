import api from './api';

export const getCampaigns = (params) => api.get('/campaigns', { params });
export const getCampaignById = (id) => api.get(`/campaigns/${id}`);
export const createCampaign = (data) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value);
    }
  });
  return api.post('/campaigns', formData);
};
export const updateCampaign = (id, data) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      formData.append(key, value);
    }
  });
  return api.put(`/campaigns/${id}`, formData);
};
export const deleteCampaign = (id) => api.delete(`/campaigns/${id}`);
export const donateToCampaign = (id, amount) => api.post(`/campaigns/${id}/donate`, { amount });
export const completeCampaign = (id) => api.put(`/campaigns/${id}/complete`);
export const getCampaignContributors = (id) => api.get(`/campaigns/${id}/contributors`);
