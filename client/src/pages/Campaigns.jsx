import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { getCampaigns } from '../services/campaignService';
import CampaignCard from '../components/CampaignCard';
import SearchFilter from '../components/SearchFilter';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { CAMPAIGN_CATEGORIES } from '../utils/formatters';
import { useAuth } from '../hooks/useAuth';

const CAMPAIGN_SORT_OPTIONS = [
  { value: 'raised-desc', label: 'Most Funded' },
  { value: 'raised-asc', label: 'Least Funded' },
  { value: 'deadline', label: 'Deadline Soon' },
  { value: 'newest', label: 'Newest First' },
];

const Campaigns = () => {
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('raised-desc');
  const { isAuthenticated } = useAuth();

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sort === 'raised-desc' ? undefined : sort };
      if (search) params.search = search;
      if (category) params.category = category;
      const { data } = await getCampaigns(params);
      setCampaigns(data.data);
    } catch {
      setCampaigns([]);
    } finally {
      setLoading(false);
    }
  }, [search, category, sort]);

  useEffect(() => {
    const timer = setTimeout(fetchCampaigns, search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [fetchCampaigns, search]);

  return (
    <div className="page-container">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Campus Funding</h1>
          <p className="mt-1 text-gray-500">Support campus initiatives through crowdfunding</p>
        </div>
        {isAuthenticated && (
          <Link to="/campaigns/create" className="btn-primary">+ Start Campaign</Link>
        )}
      </div>

      <SearchFilter
        search={search}
        onSearchChange={setSearch}
        category={category}
        onCategoryChange={setCategory}
        sort={sort}
        onSortChange={setSort}
        categories={CAMPAIGN_CATEGORIES}
        sortOptions={CAMPAIGN_SORT_OPTIONS}
        placeholder="Search campaigns by title..."
      />

      {loading ? (
        <LoadingSpinner />
      ) : campaigns.length === 0 ? (
        <EmptyState
          title="No campaigns found"
          description="Try adjusting your search or filters"
          action={isAuthenticated && <Link to="/campaigns/create" className="btn-primary">Start Campaign</Link>}
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {campaigns.map((campaign) => (
            <CampaignCard key={campaign._id} campaign={campaign} />
          ))}
        </div>
      )}
    </div>
  );
};

export default Campaigns;
