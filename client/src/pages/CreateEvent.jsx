import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createEvent, updateEvent, getEventById } from '../services/eventService';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import { EVENT_CATEGORIES } from '../utils/formatters';

const CreateEvent = () => {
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
    date: '',
    venue: '',
    registrationDeadline: '',
    maxParticipants: '',
    image: null,
  });

  useEffect(() => {
    if (!isEdit) return;
    const fetchEvent = async () => {
      try {
        const { data } = await getEventById(id);
        const event = data.data;
        setForm({
          title: event.title,
          description: event.description,
          category: event.category,
          date: event.date?.slice(0, 16),
          venue: event.venue,
          registrationDeadline: event.registrationDeadline?.slice(0, 10),
          maxParticipants: event.maxParticipants,
          image: null,
        });
      } catch {
        setError('Failed to load event');
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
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
        await updateEvent(id, payload);
      } else {
        await createEvent(payload);
      }
      navigate('/events');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save event');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;

  return (
    <div className="page-container max-w-2xl">
      <h1 className="mb-6 text-3xl font-bold text-gray-900">
        {isEdit ? 'Edit Event' : 'Create Event'}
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
                {EVENT_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Max Participants</label>
              <input name="maxParticipants" type="number" required min={1} className="input-field" value={form.maxParticipants} onChange={handleChange} />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium">Event Date</label>
              <input name="date" type="datetime-local" required className="input-field" value={form.date} onChange={handleChange} />
            </div>
            <div>
              <label className="mb-1 block text-sm font-medium">Registration Deadline</label>
              <input name="registrationDeadline" type="date" required className="input-field" value={form.registrationDeadline} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Venue</label>
            <input name="venue" required className="input-field" value={form.venue} onChange={handleChange} />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium">Event Image</label>
            <input name="image" type="file" accept="image/*" className="input-field" onChange={handleChange} />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? 'Saving...' : isEdit ? 'Update Event' : 'Create Event'}
            </button>
            <button type="button" onClick={() => navigate(-1)} className="btn-secondary">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateEvent;
