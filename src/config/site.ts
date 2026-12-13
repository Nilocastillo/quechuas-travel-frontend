/**
 * Configuración central del sitio. ÚNICA fuente de verdad para datos de contacto,
 * legales, redes y cifras de marca. Ningún componente debe hardcodear estos valores.
 */

const siteUrl = 'https://quechuastravel.com';
const WP = 'https://quechuastravel.com/wp-content/uploads/';

export const site = {
  name: 'Quechuas Travel',
  url: siteUrl,
  description:
    'Agencia de turismo en Cusco, Perú. Tours a Machu Picchu, Valle Sagrado, Montaña de 7 Colores y más destinos con guías expertos.',
  locale: 'es_PE',
  defaultOgImage: `${siteUrl}/imagenes/viajeros-con-ponchos-andinos-en-cusco.webp`,

  logo: { src: '/logo-quechuas-travel.svg', alt: 'Quechuas Travel', width: 540, height: 214 },

  /**
   * Imágenes de marca de la home. La foto del hero se gestiona en Strapi (Home > Hero).
   * `stats`: una foto por cifra, en el mismo orden que `stats` (años, viajeros, tours).
   */
  images: {
    stats: [
      {
        src: `${WP}2026/05/Los-guias-que-hacen-de-cada-tour-una-experiencia-autentica-1.webp`,
        alt: 'Equipo de guías de Quechuas Travel en Cusco',
      },
      {
        src: '/imagenes/viajeros-con-ponchos-andinos-en-cusco.webp',
        alt: 'Pareja de viajeros con ponchos andinos en Cusco',
      },
      { src: `${WP}2026/03/machu-picchu-en-full-day-a-machu-picchu.webp`, alt: 'Ciudadela de Machu Picchu' },
    ],
  },

  legal: {
    businessName: 'Quechua Travel E.I.R.L.',
    ruc: '20603791470',
  },

  address: {
    street: 'Calle San Andrés 218',
    city: 'Cusco',
    postalCode: '08002',
    region: 'Cusco',
    country: 'PE',
    full: 'Calle San Andrés 218, Cusco 08002',
  },

  /** Google Business profile (place cid): map embed and "Cómo llegar" open the company listing. */
  googleMaps: {
    cid: '8829760045480809569',
    url: 'https://www.google.com/maps?cid=8829760045480809569',
    embed: 'https://www.google.com/maps/embed?origin=mfe&pb=!1m4!3m2!1m1!4s8829760045480809569!6i16',
  },

  hours: {
    label: 'Lun–Dom 9:00–20:00',
    schema: 'Mo-Su 09:00-20:00',
  },

  /** Número oficial (confirmado por el cliente). Único número de contacto del sitio. */
  whatsapp: {
    number: '51976269189', // formato wa.me: código país + número, sin "+" ni espacios
    display: '+51 976 269 189',
    e164: '+51976269189', // para tel: y JSON-LD
  },

  email: '', // TODO(cliente): confirmar correo de reservas

  socials: [
    { name: 'Facebook', href: 'https://www.facebook.com/quechuastravelperu', icon: 'facebook' },
    { name: 'Instagram', href: 'https://www.instagram.com/quechuas_travel', icon: 'instagram' },
    { name: 'TikTok', href: 'https://www.tiktok.com/@quechuastravel', icon: 'tiktok' },
  ],

  /** Cifras confirmadas por el cliente. Se renderizan con su valor final y solo se animan con JS. */
  stats: [
    { value: 10, prefix: '+', suffix: '', label: 'años de experiencia' },
    { value: 5000, prefix: '+', suffix: '', label: 'viajeros atendidos' },
    { value: 30, prefix: '+', suffix: '', label: 'tours disponibles' },
  ],

  /** Licencias y registros que respaldan a la agencia. Logos del sitio actual (reemplazables). */
  licenses: [
    {
      name: 'GERCETUR',
      detail: 'Registro en la Gerencia Regional de Comercio Exterior y Turismo',
      logo: `${WP}2026/01/gercetur-logo.webp`,
    },
    {
      name: 'Licencia municipal',
      detail: 'Licencia de funcionamiento en Cusco',
      logo: `${WP}2026/01/logo-de-desarollo-economico-de-cusco.webp`,
    },
    { name: 'Sunarp', detail: 'Empresa inscrita en Registros Públicos', logo: `${WP}2026/01/sunarp-logo.webp` },
    { name: 'SUNAT', detail: 'RUC 20603791470', logo: `${WP}2026/01/Sunat-logo.webp` },
  ],
} as const;

export type Site = typeof site;
