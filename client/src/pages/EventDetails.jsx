import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getEventById, registerForEvent, deleteEvent, getEventParticipants } from '../services/eventService';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';
import Alert from '../components/Alert';
import { formatDate, formatDateTime, STATUS_COLORS } from '../utils/formatters';

const EventDetails = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [event, setEvent] = useState(null);
  const [participants, setParticipants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [showParticipants, setShowParticipants] = useState(false);

  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const { data } = await getEventById(id);
        setEvent(data.data);
      } catch {
        setMessage({ type: 'error', text: 'Event not found' });
      } finally {
        setLoading(false);
      }
    };
    fetchEvent();
  }, [id]);

  const handleRegister = async () => {
    if (!isAuthenticated) return navigate('/login');
    setActionLoading(true);
    try {
      await registerForEvent(id);
      setMessage({ type: 'success', text: 'Successfully registered!' });
      const { data } = await getEventById(id);
      setEvent(data.data);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Registration failed' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this event?')) return;
    try {
      await deleteEvent(id);
      navigate('/events');
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Delete failed' });
    }
  };

  const loadParticipants = async () => {
    try {
      const { data } = await getEventParticipants(id);
      setParticipants(data.data);
      setShowParticipants(true);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Failed to load participants' });
    }
  };

  if (loading) return <LoadingSpinner fullScreen />;
  if (!event) return <div className="page-container"><Alert type="error" message="Event not found" /></div>;

  const isOrganizer = user && String(event.organizer?._id || event.organizer) === String(user._id);
  const canRegister = event.status === 'approved' && !event.isRegistered && new Date() <= new Date(event.registrationDeadline);

  return (
    <div className="page-container">
      <Alert type={message.type} message={message.text} onClose={() => setMessage({ type: '', text: '' })} />

      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="overflow-hidden rounded-xl bg-gray-100">
            {event.imageUrl ? (
              <img src={event.imageUrl} alt={event.title} className="aspect-video w-full object-cover" />
            ) : (
              <div className="flex aspect-video items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200 text-6xl">
                🎓
              </div>
            )}
          </div>
          <div className="mt-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span className="rounded-full bg-primary-50 px-3 py-1 text-sm font-medium text-primary-700">
                {event.category}
              </span>
              <span className={`rounded-full px-3 py-1 text-sm font-medium ${STATUS_COLORS[event.status]}`}>
                {event.status}
              </span>
            </div>
            <h1 className="text-3xl font-bold text-gray-900">{event.title}</h1>
            <p className="mt-4 whitespace-pre-wrap text-gray-600">{event.description}</p>
          </div>
        </div>

        <div className="space-y-4">
          <div className="card space-y-3">
            <h3 className="font-semibold text-gray-900">Event Details</h3>
            <div className="space-y-2 text-sm">
              <p><span className="text-gray-500">Date:</span> {formatDateTime(event.date)}</p>
              <p><span className="text-gray-500">Venue:</span> {event.venue}</p>
              <p><span className="text-gray-500">Registration Deadline:</span> {formatDate(event.registrationDeadline)}</p>
              <p><span className="text-gray-500">Participants:</span> {event.registrationCount} / {event.maxParticipants}</p>
              <p><span className="text-gray-500">Organizer:</span> {event.organizer?.name}</p>
            </div>

            {canRegister && (
              <button onClick={handleRegister} disabled={actionLoading} className="btn-primary w-full">
                {actionLoading ? 'Registering...' : 'Register Now'}
              </button>
            )}
            {event.isRegistered && (
              <p className="rounded-lg bg-green-50 p-3 text-center text-sm font-medium text-green-700">
                ✓ You are registered
              </p>
            )}

            {isOrganizer && (
              <div className="space-y-2 border-t pt-3">
                <Link to={`/events/${id}/edit`} className="btn-secondary w-full text-center">Edit Event</Link>
                <button onClick={loadParticipants} className="btn-secondary w-full">View Participants</button>
                <button onClick={handleDelete} className="btn-danger w-full">Delete Event</button>
              </div>
            )}
          </div>
        </div>
      </div>

      {showParticipants && (
        <div className="mt-8 card">
          <h3 className="mb-4 text-lg font-semibold">Participants ({participants.length})</h3>
          {participants.length === 0 ? (
            <p className="text-gray-500">No participants yet</p>
          ) : (
            <div className="divide-y">
              {participants.map((p) => (
                <div key={p._id} className="flex items-center justify-between py-3">
                  <div>
                    <p className="font-medium">{p.student.name}</p>
                    <p className="text-sm text-gray-500">{p.student.email} · {p.student.department}</p>
                  </div>
                  <span className="text-xs text-gray-400">{formatDate(p.registeredAt)}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default EventDetails;
