/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  experimental: {
    serverComponentsExternalPackages: [
      "unpdf",
      "pg",
      "@alicloud/dypnsapi20170525",
      "@alicloud/openapi-client",
    ],
  },
};

export default nextConfig;
