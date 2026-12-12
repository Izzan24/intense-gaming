/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    unoptimized: true, // Wajib agar gambar dari Cloudflare R2 tidak error di paket gratis
  },
};

export default nextConfig;