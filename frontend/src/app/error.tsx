'use client';
export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="status-page" id="main-content">
      <p className="status-label">Bambu Lab</p>
      <h1>We’ll be right back.</h1>
      <p>
        The storefront is temporarily unavailable. Please try again shortly.
      </p>
      <button className="status-button" type="button" onClick={reset}>
        Try again
      </button>
    </main>
  );
}
