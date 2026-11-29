import { withPayload } from '@payloadcms/next/withPayload';
import type { NextConfig } from 'next';
import path from 'path';
import { fileURLToPath } from 'url';

const dirname = path.dirname(fileURLToPath(import.meta.url));

const nextConfig: NextConfig = {
  images: { localPatterns: [{ pathname: '/api/media/file/**' }] },
  turbopack: { root: path.resolve(dirname) },
  async redirects() {
    return [{ source: '/', destination: '/ro', permanent: false }];
  },
};

export default withPayload(nextConfig, { devBundleServerPackages: false });
