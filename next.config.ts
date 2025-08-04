import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'occ-0-8194-55.1.nflxso.net',
      },
      {
        protocol: 'https',
        hostname: 'stream.mux.com',
      },
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'https',
        hostname: 'ixvavfuobcupxyqjtgtg.supabase.co',
      },
    ],
  },
  // Suppression de la redirection qui causait le 404
  async redirects() {
    return [
      {
        source: '/',
        destination: '/formation-en-ligne-microshading',
        permanent: true, 
      },
    ]
  },
};

export default nextConfig;