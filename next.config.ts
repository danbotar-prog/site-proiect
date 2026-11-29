import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  async redirects() {
    return [{ source: '/', destination: '/ro', permanent: false }];
  },
};

export default nextConfig;
