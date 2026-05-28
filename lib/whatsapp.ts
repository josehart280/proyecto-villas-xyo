/**
 * WhatsApp Message Utilities for Villas Xyo
 */

export const WHATS_APP_CONFIG = {
  PHONE: '50688690583',
  DEFAULT_MESSAGE: '¡Hola! 🌴 Vengo de la web de *Villas Xyo* 🏡%0A%0AMe gustaría consultar sobre:%0A📅 *Disponibilidad*%0A💰 *Precios*%0A📍 *Ubicación y Distancia*%0A❓ *Otras preguntas*%0A%0A¡Muchas gracias! 🙏',
};

/**
 * Generates a encoded WhatsApp URL with a personalized message
 */
export function getWhatsAppUrl(userName?: string) {
  const baseMessage = '¡Hola! 🌴 Vengo de la web de *Villas Xyo* 🏡';
  const nameSection = userName ? `\n\nMe llamo: *${userName}* 👤` : '';
  const detailsSection = '\n\nMe gustaría consultar sobre:\n📅 *Disponibilidad*\n💰 *Precios*\n📍 *Ubicación y Distancia*\n❓ *Otras preguntas*\n\n¡Muchas gracias! 🙏';
  
  const fullMessage = `${baseMessage}${nameSection}${detailsSection}`;
  return `https://wa.me/${WHATS_APP_CONFIG.PHONE}?text=${encodeURIComponent(fullMessage)}`;
}
