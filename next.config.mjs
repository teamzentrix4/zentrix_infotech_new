import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';

/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    serverComponentsExternalPackages: ['pg']
  },
  images: {
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'res.cloudinary.com'
      },
      {
        protocol: 'https',
        hostname: 'images.unsplash.com'
      }
    ]
  },
  async redirects() {
    return [
      {
        source: '/bareilly/digital-marketing-for-exporters-bareilly',
        destination: '/bareilly/digital-marketing-for-exporters-in-bareilly',
        permanent: true
      }
    ];
  },
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true
};

export default (phase) => ({ ...nextConfig, distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next' });
