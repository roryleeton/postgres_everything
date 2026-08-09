/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [{ protocol: "https", hostname: "avatar.vercel.sh", pathname: "/shadcn**" }],
  },
};

module.exports = nextConfig;
