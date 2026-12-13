/**
 * FAQs of the "Sobre nosotros" page (static for now). Answers are Blocks so they render with
 * lists like the home FAQ; `answer` keeps the plain text for the FAQPage JSON-LD.
 */
import { blocksToText } from '../lib/api/blocks';
import type { Block, Blocks, Faq } from '../lib/api/types';

const p = (text: string): Block => ({ type: 'paragraph', children: [{ type: 'text', text }] });
const ul = (...items: string[]): Block => ({
  type: 'list',
  format: 'unordered',
  children: items.map((text) => ({ type: 'list-item', children: [{ type: 'text', text }] })),
});

const entries: { question: string; answer: Blocks }[] = [
  {
    question: '¿Quechuas Travel es una agencia de viajes certificada?',
    answer: [
      p(
        'Sí, Quechuas Travel es una agencia formal y certificada que cumple con todos los requisitos legales para operar en el sector turístico. Contamos con la documentación correspondiente que respalda nuestra actividad y nos permite ofrecer servicios seguros y confiables a cada viajero.',
      ),
      p('Entre nuestros principales respaldos se encuentran:'),
      ul(
        'Certificado de GERCETUR, que nos acredita como operadores turísticos autorizados',
        'Licencia de funcionamiento emitida por la Municipalidad del Cusco',
        'Certificado de vigencia inscrito en SUNARP',
      ),
      p(
        'Estos documentos garantizan que trabajamos de manera legal, transparente y responsable, brindando a nuestros clientes la tranquilidad de viajar con una agencia formal y comprometida con la calidad del servicio.',
      ),
    ],
  },
  {
    question: '¿Qué tan seguros son los tours que ofrece Quechuas Travel?',
    answer: [
      p(
        'La seguridad de nuestros viajeros es una de las principales prioridades en Quechuas Travel. Cada tour está cuidadosamente planificado para garantizar una experiencia segura, organizada y sin imprevistos, desde el inicio del viaje hasta el retorno.',
      ),
      p('Nuestros tours se desarrollan bajo estándares que aseguran la tranquilidad de cada pasajero, e incluyen:'),
      ul(
        'Transporte turístico autorizado y en óptimas condiciones',
        'Guías profesionales certificados y con experiencia en cada ruta',
        'Itinerarios bien estructurados, respetando los tiempos de visita y descanso',
        'Acompañamiento y asistencia durante todo el recorrido',
      ),
      p(
        'Gracias a este enfoque, ofrecemos tours confiables que permiten disfrutar de Cusco con total seguridad y comodidad en cada experiencia.',
      ),
    ],
  },
  {
    question: '¿Ofrecen viajes y tours personalizados según mis preferencias?',
    answer: [
      p(
        'Sí, en Quechuas Travel ofrecemos viajes y tours personalizados, diseñados según tus preferencias, tiempos y forma de viajar. Entendemos que cada viajero es diferente, por eso adaptamos cada experiencia para que disfrutes de un recorrido hecho a tu medida.',
      ),
      p('Podemos personalizar tu viaje considerando aspectos como:'),
      ul(
        'Número de días y fechas de viaje',
        'Lugares y atractivos que deseas visitar',
        'Tipo de servicio (tour grupal o privado)',
        'Categoría de alojamiento y nivel de comodidad',
        'Ritmo del itinerario y necesidades especiales',
      ),
      p(
        'De esta manera, te ofrecemos una experiencia flexible, bien organizada y alineada a lo que realmente esperas de tu viaje por Cusco y otros destinos del Perú.',
      ),
    ],
  },
  {
    question: '¿Cuántos años de experiencia tiene Quechuas Travel en el sector turístico?',
    answer: [
      p(
        'Contamos con más de 10 años de experiencia en el sector turístico, organizando viajes y tours en Cusco y otros destinos del Perú. A lo largo de estos años, hemos trabajado con viajeros nacionales e internacionales, lo que nos ha permitido conocer el destino en profundidad y perfeccionar cada uno de nuestros servicios.',
      ),
      p(
        'Esta trayectoria nos permite ofrecer itinerarios bien planificados, atención personalizada y un acompañamiento constante durante todo el viaje. Nuestra experiencia es uno de los principales respaldos para brindar tours seguros, organizados y alineados a las expectativas de cada viajero.',
      ),
    ],
  },
  {
    question: '¿Qué medios de pago acepta Quechuas Travel?',
    answer: [
      p(
        'Aceptamos todos los medios de pago, con el objetivo de facilitar el proceso de reserva y brindar mayor comodidad a nuestros viajeros. Contamos con opciones seguras y flexibles para que elijas la que mejor se adapte a ti.',
      ),
      p('Entre los medios de pago que aceptamos se encuentran:'),
      ul(
        'Tarjetas de crédito y débito',
        'Transferencias bancarias',
        'Pagos en efectivo (previa coordinación)',
        'Plataformas de pago digitales',
      ),
      p(
        'De esta manera, garantizamos un proceso de pago sencillo, seguro y sin complicaciones, permitiéndote confirmar tu viaje con total confianza.',
      ),
    ],
  },
];

export const aboutFaqs: Faq[] = entries.map((entry, index) => ({
  id: `sobre-nosotros-faq-${index + 1}`,
  question: entry.question,
  answer: blocksToText(entry.answer),
  answerBlocks: entry.answer,
}));
