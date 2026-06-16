import { Link } from 'react-router-dom';

const Footer = () => (
  <footer className="mt-auto border-t border-gray-200 bg-white">
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary-600 text-xs font-bold text-white">
            MC
          </div>
          <span className="font-semibold text-gray-900">MyCampus</span>
        </div>
        <div className="flex gap-6 text-sm text-gray-500">
          <Link to="/events" className="hover:text-primary-600">Events</Link>
          <Link to="/campaigns" className="hover:text-primary-600">Funding</Link>
          <Link to="/dashboard" className="hover:text-primary-600">Dashboard</Link>
        </div>
        <p className="text-sm text-gray-400">&copy; {new Date().getFullYear()} MyCampus. All rights reserved.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
