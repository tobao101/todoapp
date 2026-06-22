import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Turbopack has a bug with non-ASCII (Japanese) directory names.
  // Use webpack until the fix lands upstream.
  turbopack: undefined,
};

export default nextConfig;
