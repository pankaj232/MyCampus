import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getEvents } from '../services/eventService';
import EventCard from '../components/EventCard';
import SearchFilter from '../components/SearchFilter';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { EVENT_CATEGORIES } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';

const EVENT_SORT_OPTIONS = [
  { value: 'date', label: 'Date (Earliest)' },
  { value: 'date-desc', label: 'Date (Latest)' },
  { value: 'newest', label: 'Newest First' },
];

const Events = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('date');
  const { isAuthenticated } = useAuth();

  const fetchEvents = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort };
      if (search) params.search = search;
      if (category) params.category = category;
      const { data } = await getEvents(params);
      setEvents(data.data);
    } catch {
      setEvents([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchEvents, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchEvents, search]);

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Campus Events</h1>
          <p className="mt-1 text-gray-500">Discover and register for upcoming campus events</p>
        </div>
        {isAuthenticated && (
          <Link to="/events/create" className="btn-primary">+ Create Event</Link>
        )}
      </div>

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        sort={sort}
        onSortChange={setSort}
        categories={EVENT_CATEGORIES}
        sortOptions={EVENT_SORT_OPTIONS}
        placeholder="Search events by title..."
      />

      {loading ? (
        <LoadingSpinner />
      ) : events.length === 0 ? (
        <EmptyState
          title="No events found"
          description="Try adjusting your search or filters"
          action={isAuthenticated && <Link to="/events/create" className="btn-primary">Create Event</Link>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {events.map((event) => (
            <EventCard key={event._id} event={event} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Events;
