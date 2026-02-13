/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: process.env.NEXT_PUBLIC_AWS_S3_BUCKET
      ? [
          {
            protocol: "https",
            hostname: process.env.NEXT_PUBLIC_AWS_S3_BUCKET,
          },
        ]
      : [],
  },
};

export default nextConfig;
