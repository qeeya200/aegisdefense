/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: [
      "unpdf",
      "better-sqlite3",
      "@alicloud/dypnsapi20170525",
      "@alicloud/openapi-client",
    ],
  },
};

export default nextConfig;
