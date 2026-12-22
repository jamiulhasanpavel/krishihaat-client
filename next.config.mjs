/** @type {import('next').NextConfig} */
const nextConfig = {
  experimental: {
    agentFeedback: true,
  },
  async rewrites() {
    const backendOrigin = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, "")
      || "https://krishihaat-server-umber.vercel.app";
    const proxyOrigin = /^https?:\/\//i.test(backendOrigin)
      && !/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(backendOrigin)
      ? backendOrigin
      : "https://krishihaat-server-umber.vercel.app";

    return [
      {
        source: "/api/:path*",
        destination: `${proxyOrigin}/api/:path*`,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ],
  },
};

export default nextConfig;
