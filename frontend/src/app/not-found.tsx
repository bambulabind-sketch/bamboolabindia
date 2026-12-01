import Link from 'next/link';
export default function NotFound() {
  return (
    <main className="status-page" id="main-content">
      <p className="status-label">404</p>
      <h1>Page not found.</h1>
      <p>This page is not available. Explore our homepage instead.</p>
      <Link className="status-button" href="/">
        Back to home
      </Link>
    </main>
  );
}
