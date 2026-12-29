import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <p className="text-5xl font-bold text-primary-600">404</p>
      <h1 className="mt-3 text-2xl font-semibold text-slate-800">Page Not Found</h1>
      <p className="mt-2 text-sm text-slate-500">
        The page you are looking for does not exist or has not been built yet.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-primary-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-primary-700"
      >
        Back to Home
      </Link>
    </div>
  );
}
