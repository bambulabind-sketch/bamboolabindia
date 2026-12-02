import 'server-only';
// Shared by server rendering and the browser's same-origin API proxy.
export const apiOrigin = (process.env.API_INTERNAL_URL || 'https://bamboolabindia.onrender.com').replace(/\/$/, '');
