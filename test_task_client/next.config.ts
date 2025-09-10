import type { NextConfig } from "next";

const nextConfig = {
    async redirects() {
        return [
          {
            source: '/',
            destination: '/i',
            permanent: true,
          },
        ]
      },
    
};

export default nextConfig;
