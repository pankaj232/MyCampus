import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createCampaign, updateCampaign, getCampaignById } from '../services/campaignService';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import { CAMPAIGN_CATEGORIES } from '../utils/formatters';

const CreateCampaign = () => {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: '',
    goalAmount: '',
    deadline: '',
    image: null,
  });

  useEffect(() => {
    if (!isEdit) return;
    const fetchCampaign = async () => {
      try {
        const { data } = await getCampaignById(id);
        const campaign = data.data;
        setForm({
          title: campaign.title,
          description: campaign.description,
          category: campaign.category,
          goalAmount: campaign.goalAmount,
          deadline: campaign.deadline?.slice(0, 10),
          image: null,
        });
      } catch {
        setError('Failed to load campaign');
      } finally {
        setLoading(false);
      }
    };
    fetchCampaign();
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: files ? files[0] : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      const payload = { ...form, image: form.image };
      if (isEdit) {
        await updateCampaign(id, payload);
      } else {
        await createCampaign(payload);
      }
      navigate('/campaigns');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save campaign');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="page-container max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        {isEdit ? 'Edit Campaign' : 'Start a Campaign'}
      </h1>
      <div className="card">
        <Alert message={error} onClose={() => setError('')} />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Title</label>
            <input name="title" required className="input-field" value={form.title} onChange={handleChange} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea name="description" required rows={4} className="input-field" value={form.description} onChange={handleChange} />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Category</label>
              <select name="category" required className="input-field" value={form.category} onChange={handleChange}>
                <option value="">Select category</option>
                {CAMPAIGN_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Goal Amount (₹)</label>
              <input name="goalAmount" type="number" required min={1} className="input-field" value={form.goalAmount} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Deadline</label>
            <input name="deadline" type="date" required className="input-field" value={form.deadline} onChange={handleChange} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Campaign Image</label>
            <input name="image" type="file" accept="image/*" className="input-field" onChange={handleChange} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : isEdit ? 'Update Campaign' : 'Launch Campaign'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateCampaign;
