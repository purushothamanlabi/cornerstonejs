import path from 'node:path';

/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  webpack: (config) => {
    config.resolve.fallback = {
      ...config.resolve.fallback,
      fs: false,
    };
    config.resolve.alias = {
      ...config.resolve.alias,
      '@icr/polyseg-wasm': path.resolve(
        process.cwd(),
        'lib/cornerstone/polysegStub.ts'
      ),
    };

    return config;
  },
};

export default nextConfig;
