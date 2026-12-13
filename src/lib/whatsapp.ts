import { site } from '../config/site';

/** Crea un enlace wa.me con mensaje prellenado. */
export function whatsappLink(message?: string): string {
  const base = `https://wa.me/${site.whatsapp.number}`;
  return message ? `${base}?text=${encodeURIComponent(message)}` : base;
}

/** Mensaje estándar para reservar un tour concreto. */
export function tourBookingLink(tourTitle: string, url?: string): string {
  const lines = [
    `¡Hola ${site.name}! Quiero reservar el tour "${tourTitle}".`,
    '¿Me ayudan con disponibilidad y precio para mis fechas?',
  ];
  if (url) lines.push(url);
  return whatsappLink(lines.join('\n'));
}

/** Mensaje genérico desde CTAs que no son de un tour. */
export function generalContactLink(): string {
  return whatsappLink(`¡Hola ${site.name}! Quiero armar un viaje por Perú. ¿Me ayudan?`);
}
