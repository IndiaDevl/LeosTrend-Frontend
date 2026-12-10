import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaWhatsapp } from "react-icons/fa";
import { WHATSAPP_NUMBER, buildOrderWhatsAppMessage, buildWhatsAppLink } from "../config/site";
import { trackPurchase } from "../utils/analytics";
import "./OrderSuccess.css";

function OrderSuccess() {
  const { state } = useLocation();
  const orderId = state?.orderId;
  const orderNumber = state?.orderNumber;
  // Set by Checkout after a successful payment (display only).
  const summary = state?.summary || null;

  useEffect(() => {
    if (!summary) return;
    trackPurchase({
      transactionId: orderNumber || orderId || summary.paymentId,
      value: summary.total,
      shipping: summary.shipping,
      items: summary.items,
    });
  }, [summary, orderNumber, orderId]);

  const whatsappLink = summary && WHATSAPP_NUMBER
    ? buildWhatsAppLink(buildOrderWhatsAppMessage({ ...summary, orderNumber: orderNumber || (orderId ? `#${orderId}` : "") }))
    : "";

  return (
    <div className="order-success-page container">
      <div className="order-success-card">
        <p className="order-success-kicker">Payment Completed</p>
        <h1 className="order-success-title">Order Placed Successfully!</h1>
        <p>Thank you for your purchase. You will receive an email confirmation soon.</p>

        {(orderNumber || orderId) && (
          <div className="order-success-reference">
            <span>Order Reference</span>
            <strong>{orderNumber || `#${orderId}`}</strong>
          </div>
        )}

        {whatsappLink && (
          <div className="order-success-whatsapp">
            <p>Send your order details to us on WhatsApp for quick updates on dispatch and delivery.</p>
            <a className="order-success-wa-btn" href={whatsappLink} target="_blank" rel="noopener noreferrer">
              <FaWhatsapp aria-hidden="true" />
              Send order details on WhatsApp
            </a>
          </div>
        )}

        <div className="order-success-actions">
          <Link to="/orders" className="order-success-link alt">View My Orders</Link>
          <Link to="/" className="order-success-link">Back to Home</Link>
        </div>
      </div>
    </div>
  );
}
export default OrderSuccess;
