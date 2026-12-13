/** Archived schema for the original JSON fixtures. Not registered with Astro. */
import { defineCollection, reference } from 'astro:content';
import { file, glob } from 'astro/loaders';
import { z } from 'astro/zod';

const imageSchema = z.object({
  src: z.url({ protocol: /^https$/ }),
  alt: z.string(),
});

/** Estado editorial: lo que no esté "validado" requiere revisión del cliente. */
const contentStatus = z.enum(['validado', 'pendiente-validacion']).default('pendiente-validacion');

const destinations = defineCollection({
  loader: file('src/data/destinations.json'),
  schema: z.object({
    name: z.string(),
    tagline: z.string(),
    description: z.string(),
    /** Imagen del hero del listado (puede ser un collage con transparencia). */
    heroImage: imageSchema,
    /** Foto para tarjetas/tiles (se recorta con object-fit: cover). */
    cardImage: imageSchema,
    /** Foto horizontal en alta para las tarjetas grandes de la home (16:10). */
    coverImage: imageSchema.extend({ credit: z.string().optional() }),
    /** Sección "Visita" del listado: lugares emblemáticos del destino. */
    visit: z.object({
      title: z.string(),
      intro: z.string(),
      places: z.array(
        z.object({
          name: z.string(),
          /** Opcional: sin foto libre disponible, la tarjeta se muestra en color sólido. */
          image: imageSchema.extend({ credit: z.string().optional(), creditUrl: z.url().optional() }).optional(),
        }),
      ),
    }),
    order: z.number().int(),
    comingSoon: z.boolean().default(false),
    seo: z.object({ title: z.string().optional(), description: z.string().optional() }).optional(),
  }),
});

const faqs = defineCollection({
  loader: file('src/data/faqs.json'),
  schema: z.object({
    question: z.string(),
    answer: z.string(),
    /** Dónde se muestra la pregunta: "home", "tour" (genérica de tours), etc. */
    placements: z.array(z.string()).default([]),
    order: z.number().int().default(0),
  }),
});

const itineraryStep = z.object({
  time: z.string().optional(),
  text: z.string(),
});

const tours = defineCollection({
  loader: glob({ pattern: '**/*.json', base: './src/data/tours' }),
  schema: z.object({
    title: z.string(),
    tagline: z.string(),
    destination: reference('destinations'),
    /** Precio "desde" en USD. null = "Consultar precio". */
    priceFrom: z.number().nullable(),
    durationDays: z.number().int().positive(),
    durationNights: z.number().int().nonnegative().default(0),
    groupSize: z.string().optional(),
    accommodation: z.string().optional(),
    startsAt: z.string().optional(),
    endsAt: z.string().optional(),
    transport: z.string().optional(),
    featured: z.boolean().default(false),
    /** Etiqueta comercial opcional ("Más vendido"). Solo si el cliente lo confirma. */
    badge: z.string().optional(),
    /** Valoración agregada REAL (p. ej. de Tripadvisor). Si no existe, la UI no muestra rating. */
    rating: z.number().min(0).max(5).optional(),
    reviewCount: z.number().int().nonnegative().optional(),
    summary: z.string(),
    images: z.array(imageSchema).min(1),
    itinerary: z
      .array(
        z.object({
          day: z.number().int().positive(),
          title: z.string(),
          description: z.string().optional(),
          steps: z.array(itineraryStep).default([]),
        }),
      )
      .default([]),
    includes: z.array(z.string()).default([]),
    excludes: z.array(z.string()).default([]),
    recommendations: z.array(z.string()).default([]),
    faqs: z.array(reference('faqs')).default([]),
    /** Ruta del sitio WordPress anterior (para 301). */
    legacyPath: z.string().optional(),
    contentStatus,
    editorialNote: z.string().optional(),
  }),
});

const reviews = defineCollection({
  loader: file('src/data/reviews.json'),
  schema: z.object({
    author: z.string(),
    country: z.string().optional(),
    rating: z.number().min(1).max(5),
    title: z.string().optional(),
    text: z.string(),
    date: z.coerce.date(),
    source: z.enum(['Tripadvisor', 'Google', 'Facebook']),
    verified: z.boolean().default(false),
    tour: reference('tours').optional(),
    /** true = reseña de ejemplo, reemplazar por una real antes de publicar. */
    placeholder: z.boolean().default(false),
  }),
});

export const collections = { destinations, faqs, tours, reviews };
