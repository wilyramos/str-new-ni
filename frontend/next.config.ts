import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // 1. Configuración de Imágenes (Cloudinary)
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
      {
        protocol: "https",
        hostname: "www.gophone.pe",
      },
      // Fotos del catálogo de demostración (backend/src/seeds/demo-catalog.data.ts)
      {
        protocol: "https",
        hostname: "images.unsplash.com",
      },
    ]
  },

  // 2. Redirecciones SEO (Vitales para no perder tráfico)
  async redirects() {
    return [
      // A) Migración de listado general antiguo
      // Si alguien entra a gophone.pe/productos -> lo manda a /catalogo
      {
        source: '/productos',
        destination: '/catalogo',
        permanent: true,
      },
      
      // B) Categorías: la sección vive en /admin/categorys
      { source: '/admin/category-v3', destination: '/admin/categorys', permanent: true },
      { source: '/admin/category-v3/:path*', destination: '/admin/categorys/:path*', permanent: true },
      { source: '/admin/products/category', destination: '/admin/categorys', permanent: true },
    ];
  },
};

export default nextConfig;