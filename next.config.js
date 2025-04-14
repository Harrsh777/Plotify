/** @type {import('next').NextConfig} */
const nextConfig = {
  env: {
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  },
  images: {
    domains: [
      "terpywsumdolqlwvwqxp.supabase.co",
      "images.unsplash.com",
      "tse3.mm.bing.net"  ,
     "encrypted-tbn0.gstatic.com",
     "cdn.pixabay.com",
     "img.freepik.com"
    ],
  },
};

module.exports = nextConfig;
