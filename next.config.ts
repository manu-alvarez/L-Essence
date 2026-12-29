import type { NextConfig } from "next";
const basePath = process.env.NEXT_PUBLIC_BASE_PATH || '';
if (basePath && !/^\/[a-z0-9][a-z0-9-]*(?:\/[a-z0-9][a-z0-9-]*)*$/.test(basePath)) {
  throw new Error('NEXT_PUBLIC_BASE_PATH must be empty or a clean lowercase path, without a trailing slash.');
}
const nextConfig: NextConfig = {basePath};
export default nextConfig;
