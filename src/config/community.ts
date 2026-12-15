export const AVC_WHATSAPP = {
  groupUrl: 'https://chat.whatsapp.com/FE93ZVxJVOGFtqpXAbY31P',
  flyerSrc: '/images/community/avc-community-flyer.jpg',
  flyerAlt:
    'AVC Community e-flyer: Are you in agribusiness? Join the Agribusiness and Value Chain Community on WhatsApp.',
  title: 'Join the AVC Community on WhatsApp',
  body: 'Connect with farmers, agribusiness owners, processors, investors, and off-takers. Open the flyer, then tap Join group.',
} as const;

export const OPEN_WHATSAPP_JOIN_EVENT = 'aairi:open-whatsapp-join';

export function openWhatsAppJoin() {
  window.dispatchEvent(new Event(OPEN_WHATSAPP_JOIN_EVENT));
}
