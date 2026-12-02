import type { NextConfig } from 'next';
const nextConfig: NextConfig = {
  devIndicators: false,
  images: { qualities: [75, 90] },
  distDir: process.env.NODE_ENV === 'development' ? '.next-dev' : '.next',
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination:
          (process.env.API_INTERNAL_URL || 'https://bamboolabindia.onrender.com').replace(/\/$/, '') +
          '/api/v1/:path*',
      },
    ];
  },
};
export default nextConfig;
