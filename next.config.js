/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'export',
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: { unoptimized: true },
  webpack: (config, { isServer }) => {
    config.ignoreWarnings = [
      {
        message: /the request of a dependency is an expression/,
      },
    ];

    return config;
  },
};

module.exports = nextConfig;
