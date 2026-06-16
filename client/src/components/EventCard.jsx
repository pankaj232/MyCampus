import { Link } from 'react-router-dom';
import { formatDate, STATUS_COLORS } from '../utils/formatters';

const EventCard = ({ event }) => (
  <Link
    to={`/events/${event._id}`}
    className="group overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm transition hover:shadow-md"
  >
    <div className="aspect-video overflow-hidden bg-gray-100">
      {event.imageUrl ? (
        <img
          src={event.imageUrl}
          alt={event.title}
          className="h-full w-full object-cover transition group-hover:scale-105"
        />
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-primary-100 to-primary-200 text-4xl">
          🎓
        </div>
      )}
    </div>
    <div className="p-4">
      <div className="mb-2 flex items-center justify-between">
        <span className="rounded-full bg-primary-50 px-2.5 py-0.5 text-xs font-medium text-primary-700">
          {event.category}
        </span>
        {event.status && event.status !== 'approved' && (
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[event.status]}`}>
            {event.status}
          </span>
        )}
      </div>
      <h3 className="mb-1 line-clamp-1 text-lg font-semibold text-gray-900 group-hover:text-primary-600">
        {event.title}
      </h3>
      <p className="mb-3 line-clamp-2 text-sm text-gray-500">{event.description}</p>
      <div className="flex items-center justify-between text-xs text-gray-500">
        <span>📅 {formatDate(event.date)}</span>
        <span>📍 {event.venue}</span>
      </div>
      {event.registrationCount !== undefined && (
        <p className="mt-2 text-xs text-gray-400">
          {event.registrationCount} / {event.maxParticipants} registered
        </p>
      )}
    </div>
  </Link>
);

export default EventCard;
