import type { ClientWork } from "@/types";

/**
 * TRABAJOS PROFESIONALES
 * Capturas en public/images/clients/<mediaFolder>/ (se detectan solas, en orden alfabético).
 * Las que empiezan con "mobile-" se muestran como capturas de celular.
 * `featured: true` muestra el trabajo como caso destacado.
 * No incluir información privada de clientes ni enlaces privados.
 */
export const clients: ClientWork[] = [
  {
    id: "mayma",
    name: "Mayma Bikinis",
    sector: { es: "E-commerce a medida", en: "Custom e-commerce" },
    description: {
      es: "Plataforma de comercio electrónico desarrollada desde cero, con arquitectura propia, panel administrativo personalizado y múltiples integraciones de pagos, envíos y notificaciones.",
      en: "An e-commerce platform built from scratch, with its own architecture, a custom admin panel and multiple payment, shipping and notification integrations.",
    },
    note: {
      es: "No es una tienda armada sobre una plantilla: cada flujo, desde el catálogo hasta el webhook de pago, está diseñado y programado a medida.",
      en: "Not a template-based store: every flow, from the catalog to the payment webhook, is custom designed and built.",
    },
    credit: { es: "Desarrollado junto a Rafaela Sanna.", en: "Built together with Rafaela Sanna." },
    scope: {
      es: ["Comercio electrónico", "Panel administrativo", "Pagos", "Envíos", "Notificaciones"],
      en: ["E-commerce", "Admin panel", "Payments", "Shipping", "Notifications"],
    },
    highlights: {
      es: [
        "Catálogo con variantes de productos y gestión de inventario.",
        "Pagos con Mercado Pago Checkout Pro y transferencias bancarias.",
        "Envíos integrados con Correo Argentino.",
        "Panel administrativo personalizado.",
        "Notificaciones de pedidos con Resend.",
        "Gestión transaccional de stock y pedidos.",
        "Webhooks de pago con validación de seguridad e idempotencia.",
        "Descuentos, promociones y cupones.",
        "Almacenamiento y optimización de imágenes.",
      ],
      en: [
        "Catalog with product variants and inventory management.",
        "Payments with Mercado Pago Checkout Pro and bank transfers.",
        "Shipping integrated with Correo Argentino.",
        "Custom admin panel.",
        "Order notifications with Resend.",
        "Transactional stock and order management.",
        "Payment webhooks with security validation and idempotency.",
        "Discounts, promotions and coupons.",
        "Image storage and optimization.",
      ],
    },
    stack: [
      "React",
      "Vite",
      "Tailwind CSS",
      "Node.js",
      "Vercel Functions",
      "PostgreSQL",
      "Neon",
      "Mercado Pago Checkout Pro",
      "Webhooks de pagos",
      "Correo Argentino MiCorreo",
      "Resend",
      "Cloudinary",
    ],
    // El repositorio es privado: no se enlaza. Publicación de LinkedIn pendiente.
    links: [{ label: "maymabikinis.com.ar", href: "https://www.maymabikinis.com.ar/", kind: "site" }],
    mediaFolder: "mayma",
    photos: {
      "01-inicio.jpg": { alt: { es: "Página de inicio de Mayma Bikinis en desktop", en: "Mayma Bikinis home page on desktop" }, caption: { es: "Inicio", en: "Home" } },
      "02-catalogo.jpg": { alt: { es: "Catálogo de Mayma Bikinis con productos y precios", en: "Mayma Bikinis catalog with products and prices" }, caption: { es: "Catálogo", en: "Catalog" } },
      "03-personalizador.jpg": { alt: { es: "Personalizador de bikinis de Mayma en desktop", en: "Mayma bikini builder on desktop" }, caption: { es: "Personalizador", en: "Builder" } },
      "mobile-01-inicio.jpg": { alt: { es: "Inicio de Mayma Bikinis en un celular", en: "Mayma Bikinis home on a phone" }, caption: { es: "Inicio", en: "Home" } },
      "mobile-02-catalogo.jpg": { alt: { es: "Catálogo de Mayma Bikinis en un celular", en: "Mayma Bikinis catalog on a phone" }, caption: { es: "Catálogo", en: "Catalog" } },
      "mobile-03-personalizador.jpg": { alt: { es: "Personalizador de Mayma en un celular", en: "Mayma builder on a phone" }, caption: { es: "Personalizador", en: "Builder" } },
    },
    featured: true,
    published: true,
  },
  {
    id: "uruguai",
    name: "Uruguaí",
    sector: { es: "Yerba mate", en: "Yerba mate brand" },
    description: {
      es: "Desarrollo y personalización de presencia digital para una marca de yerba mate.",
      en: "Development and customization of the digital presence of a yerba mate brand.",
    },
    scope: {
      es: ["Sitio institucional", "Comercio electrónico", "Experiencia de usuario", "Personalización visual", "Herramientas de medición"],
      en: ["Brand website", "E-commerce", "User experience", "Visual customization", "Analytics tools"],
    },
    links: [
      { label: "yerbamateuruguai.com", href: "https://yerbamateuruguai.com" },
      { label: "tiendauruguai.com", href: "https://tiendauruguai.com" },
    ],
    mediaFolder: "uruguai",
    published: true,
  },
  {
    id: "andrea-dure",
    name: "Andrea Duré",
    sector: { es: "Plataforma web personalizada", en: "Custom web platform" },
    description: {
      es: "Desarrollo de una plataforma web personalizada con funcionalidades administrativas, gestión de contenido e integración de servicios.",
      en: "Development of a custom web platform with admin features, content management and service integrations.",
    },
    scope: {
      es: ["Plataforma a medida", "Panel administrativo", "Gestión de contenido", "Integración de servicios"],
      en: ["Custom platform", "Admin panel", "Content management", "Service integrations"],
    },
    links: [{ label: "andreadure.com", href: "https://andreadure.com" }],
    mediaFolder: "andrea-dure",
    published: true,
  },
  {
    id: "cofi",
    name: "COFI Lab Creativo",
    sector: { es: "Laboratorio creativo", en: "Creative studio" },
    description: {
      es: "Desarrollo de un sitio web administrable con gestión de marcas, contenido e imágenes.",
      en: "Development of a manageable website with brand, content and image management.",
    },
    scope: {
      es: ["Sitio administrable", "Gestión de marcas", "Gestión de contenido e imágenes"],
      en: ["Manageable website", "Brand management", "Content and image management"],
    },
    links: [
      { label: "cofilabcreativo.com", href: "https://cofilabcreativo.com", kind: "site" },
      { label: "Repositorio", href: "https://github.com/lufinhastudio/Cofi-Lab", kind: "repo" },
    ],
    mediaFolder: "cofi",
    published: true,
  },
];
