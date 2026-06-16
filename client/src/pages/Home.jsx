import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const Home = () => {
  const { isAuthenticated } = useAuth();

  return (
    <div>
      <section className="bg-gradient-to-br from-primary-600 via-primary-700 to-primary-900 text-white">
        <div className="page-container py-20 text-center">
          <h1 className="mb-4 text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
            Your Campus. Your Events. Your Impact.
          </h1>
          <p className="mx-auto mb-8 max-w-2xl text-lg text-primary-100">
            Discover campus events, register instantly, and crowdfund for hackathons,
            sports, clubs, scholarships, and more — all in one place.
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link to="/events" className="rounded-lg bg-white px-6 py-3 text-sm font-semibold text-primary-700 shadow hover:bg-primary-50">
              Browse Events
            </Link>
            <Link to="/campaigns" className="rounded-lg border-2 border-white/30 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10">
              Explore Funding
            </Link>
            {!isAuthenticated && (
              <Link to="/register" className="rounded-lg bg-primary-500 px-6 py-3 text-sm font-semibold text-white hover:bg-primary-400">
                Get Started
              </Link>
            )}
          </div>
        </div>
      </section>

      <section className="page-container py-16">
        <h2 className="mb-10 text-center text-3xl font-bold text-gray-900">Platform Features</h2>
        <div className="grid gap-8 md:grid-cols-3">
          {[
            {
              icon: '🎉',
              title: 'Campus Events',
              desc: 'Create, discover, and register for hackathons, workshops, sports, and cultural events.',
              link: '/events',
            },
            {
              icon: '💸',
              title: 'Crowdfunding',
              desc: 'Raise funds for club activities, medical emergencies, scholarships, and tournaments.',
              link: '/campaigns',
            },
            {
              icon: '📊',
              title: 'Student Dashboard',
              desc: 'Track your events, registrations, campaigns, and donations in one dashboard.',
              link: '/dashboard',
            },
          ].map((feature) => (
            <Link
              key={feature.title}
              to={feature.link}
              className="card group transition hover:border-primary-200 hover:shadow-md"
            >
              <div className="mb-4 text-4xl">{feature.icon}</div>
              <h3 className="mb-2 text-xl font-semibold group-hover:text-primary-600">{feature.title}</h3>
              <p className="text-sm text-gray-500">{feature.desc}</p>
            </Link>
          ))}
        </div>
      </section>

      <section className="bg-gray-100 py-16">
        <div className="page-container text-center">
          <h2 className="mb-4 text-3xl font-bold text-gray-900">Ready to make an impact?</h2>
          <p className="mb-8 text-gray-600">Join thousands of students organizing and funding campus activities.</p>
          <Link to={isAuthenticated ? '/events/create' : '/register'} className="btn-primary px-8 py-3">
            {isAuthenticated ? 'Create an Event' : 'Sign Up Free'}
          </Link>
        </div>
      </section>
    </div>
  );
};

export default Home;
