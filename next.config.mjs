import { PHASE_DEVELOPMENT_SERVER } from 'next/constants.js';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const redirectMappings = JSON.parse(
  readFileSync(new URL('./src/lib/redirectMappings.json', import.meta.url), 'utf8')
);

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
    return redirectMappings.map(({ source, destination }) => ({
      source,
      destination,
      permanent: true
    }));
  },
  compress: true,
  poweredByHeader: false,
  reactStrictMode: true
};

export default (phase) => ({ ...nextConfig, distDir: phase === PHASE_DEVELOPMENT_SERVER ? '.next-dev' : '.next' });
