/* ==========================================================================
   Site-wide settings you can edit in one place.
   ========================================================================== */

/**
 * WhatsApp number for the floating chat button, the size-guide help link and
 * the home "Join us on WhatsApp" block. Country code + number, digits only,
 * e.g. "919876543210". Set VITE_WHATSAPP_NUMBER in .env, or type it here.
 * While it is empty, every WhatsApp button stays hidden.
 * TODO(owner): add the real business WhatsApp number.
 */
export const WHATSAPP_NUMBER = String(import.meta.env.VITE_WHATSAPP_NUMBER || "").replace(/\D/g, "");

export const WHATSAPP_DEFAULT_MESSAGE = "Hi LeosTrend, I have a question about an order / a product.";

/** Instagram profile URL. TODO(owner): replace with the real handle. */
export const INSTAGRAM_URL = import.meta.env.VITE_INSTAGRAM_URL || "";

export const SITE_URL = "https://leostrend.com";
export const BRAND_NAME = "LeosTrend";

export const buildWhatsAppLink = (message = WHATSAPP_DEFAULT_MESSAGE) =>
  WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}` : "";
