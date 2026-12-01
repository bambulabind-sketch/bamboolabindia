import 'server-only';
// Shared by server rendering and the browser's same-origin API proxy.
export const apiOrigin = (process.env.API_INTERNAL_URL || 'http://127.0.0.1:4000').replace(/\/$/, '');
