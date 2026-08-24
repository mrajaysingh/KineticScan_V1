/** @type {import('next').NextConfig} */
const nextConfig = {
  webpack: (config, { isServer }) => {
    if (isServer) {
      // Ignore the optional BullMQ valkey-glide dependency to silence Next.js warnings
      config.externals.push('@valkey/valkey-glide');
    }
    return config;
  },
};

export default nextConfig;
