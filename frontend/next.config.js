/** @type {import('next').NextConfig} */
const nextConfig = {
  // Allow images from any source for previews
  images: {
    remotePatterns: [],
    dangerouslyAllowSVG: true,
  },
  // Proxy API calls to Django backend in development
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: 'http://localhost:8000/api/:path*',
      },
    ]
  },
}

module.exports = nextConfig
