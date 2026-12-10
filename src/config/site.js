/* ==========================================================================
   Site-wide settings you can edit in one place.
   ========================================================================== */

/**
 * Business WhatsApp number: country code + number, digits only. Used by the
 * floating chat button, product help links, the home/footer WhatsApp blocks
 * and the "Send order details on WhatsApp" button after payment.
 * VITE_WHATSAPP_NUMBER in the build environment overrides it.
 */
export const WHATSAPP_NUMBER = String(import.meta.env.VITE_WHATSAPP_NUMBER || "916366844738").replace(/\D/g, "");

export const WHATSAPP_DEFAULT_MESSAGE = "Hi LeosTrend, I have a question about an order / a product.";

/** Instagram profile (opens the Instagram app on phones that have it). */
export const INSTAGRAM_URL = import.meta.env.VITE_INSTAGRAM_URL || "https://www.instagram.com/leostrend_official/";

/** Public contact details shown in the footer and on the Contact page. */
export const CONTACT_EMAIL = "lt@leostrend.com";
export const CONTACT_PHONE_DISPLAY = "+91 63668 44738";
export const CONTACT_PHONE_TEL = "+916366844738";

export const SITE_URL = "https://leostrend.com";
export const BRAND_NAME = "LeosTrend";

export const buildWhatsAppLink = (message = WHATSAPP_DEFAULT_MESSAGE) =>
  WHATSAPP_NUMBER ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}` : "";

const rupees = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

/**
 * WhatsApp message with the details of a paid order. The customer taps
 * "Send" in WhatsApp, so it arrives in the business chat as a normal message.
 */
export function buildOrderWhatsAppMessage(order) {
  if (!order) return "";
  const lines = [
    "Hi LeosTrend, I just placed an order.",
    "",
    order.orderNumber ? `Order: ${order.orderNumber}` : "",
    order.paymentId ? `Payment ID: ${order.paymentId}` : "",
    "",
    "Items:",
    ...(order.items || []).map((item) => {
      const variant = [item.size && `Size ${item.size}`, item.color].filter(Boolean).join(", ");
      return `- ${item.name}${variant ? ` (${variant})` : ""} x${item.quantity || 1}: ${rupees((Number(item.price) || 0) * (Number(item.quantity) || 1))}`;
    }),
    "",
    Number(order.shipping) > 0 ? `Shipping: ${rupees(order.shipping)}` : "Shipping: Free",
    `Total paid: ${rupees(order.total)}`,
    "",
    order.customer ? `Name: ${order.customer}` : "",
    order.phone ? `Phone: ${order.phone}` : "",
    order.address ? `Delivery address: ${order.address}` : "",
  ];
  return lines.filter((line, index, all) => line !== "" || (all[index - 1] !== "" && index > 0)).join("\n").trim();
}
