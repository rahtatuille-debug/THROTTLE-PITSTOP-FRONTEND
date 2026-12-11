const apiBase = (process.env.NEXT_PUBLIC_API_URL || process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8000/api").replace(/\/$/, "");
const api = new URL(apiBase);

/** @type {import('next').NextConfig} */
module.exports = {
  async rewrites() {
    return [{ source: "/store-api/:path*", destination: `${apiBase}/:path*/` }];
  },
  images: {
    remotePatterns: [
      { protocol: api.protocol.slice(0, -1), hostname: api.hostname, port: api.port },
      { protocol: "http", hostname: "localhost" },
      { protocol: "https", hostname: "res.cloudinary.com" },
    ],
  },
};
