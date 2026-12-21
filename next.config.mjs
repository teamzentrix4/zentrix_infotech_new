import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { fileURLToPath } from 'node:url';

/** @type {import('next').NextConfig} */
const nextConfig = {
  async rewrites() {
    return { beforeFiles: [{source:'/:banner([a-z0-9-]+banner[a-z0-9-]*\\.html)',destination:'/api/site-banner/:banner'}] };
  },
  webpack(config) {
    config.module.rules.unshift({
      test: /\.js$/,
      include: fileURLToPath(new URL('./src/', import.meta.url)),
      enforce: 'pre',
      use: fileURLToPath(new URL('./scripts/content/loader.cjs', import.meta.url)),
    });
    return config;
  },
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
