import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaClock, FaPaperPlane, FaWhatsapp, FaInstagram } from "react-icons/fa";
import { CONTACT_EMAIL, CONTACT_PHONE_DISPLAY, CONTACT_PHONE_TEL, INSTAGRAM_URL, WHATSAPP_NUMBER, buildWhatsAppLink } from "../config/site";
import "./Contact.css";

function Contact(){

const navigate=useNavigate();
const [form, setForm] = useState({ name: "", email: "", subject: "", message: "" });
const [formError, setFormError] = useState("");
const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

// The form has no mail backend: it opens WhatsApp with the message filled in
// (or the email app if WhatsApp isn't configured). The customer taps Send.
const handleSubmit = (event) => {
  event.preventDefault();
  if (!form.name.trim() || !form.message.trim()) {
    setFormError("Please add your name and a message.");
    return;
  }
  setFormError("");
  const text = [
    `Hi LeosTrend, this is ${form.name.trim()}.`,
    form.subject.trim() ? `Subject: ${form.subject.trim()}` : "",
    "",
    form.message.trim(),
    form.email.trim() ? `\nEmail: ${form.email.trim()}` : "",
  ].filter((line, index) => line !== "" || index === 2).join("\n");
  if (WHATSAPP_NUMBER) {
    window.open(buildWhatsAppLink(text), "_blank", "noopener,noreferrer");
  } else {
    window.location.href = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(form.subject.trim() || "Website enquiry")}&body=${encodeURIComponent(text)}`;
  }
};

return(

<div className="contact-page container">

<div className="page-nav">

<button onClick={()=>navigate(-1)}>← Back</button>

<button onClick={()=>navigate("/")}>Home</button>

</div>

<section className="contact-hero">

<p className="contact-kicker">Premium Support</p>

<h1 className="contact-title">Contact LeosTrend</h1>

<p className="contact-lead">
Need help with sizing, orders, or custom requests? Reach out and our team will respond quickly with a personalized solution.
</p>

</section>

<div className="contact-container">

<div className="contact-info">

<article className="contact-card">

<div className="contact-icon-wrap">
<FaEnvelope/>
</div>

<div className="contact-card-text">
<h3>Email</h3>
<p><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></p>
</div>

</article>

<article className="contact-card">

<div className="contact-icon-wrap">
<FaPhone/>
</div>

<div className="contact-card-text">
<h3>Phone</h3>
<p><a href={`tel:${CONTACT_PHONE_TEL}`}>{CONTACT_PHONE_DISPLAY}</a></p>
</div>

</article>

{WHATSAPP_NUMBER && (
<article className="contact-card">
<div className="contact-icon-wrap">
<FaWhatsapp/>
</div>
<div className="contact-card-text">
<h3>WhatsApp</h3>
<p><a href={buildWhatsAppLink()} target="_blank" rel="noopener noreferrer">Chat with us on WhatsApp</a></p>
</div>
</article>
)}

{INSTAGRAM_URL && (
<article className="contact-card">
<div className="contact-icon-wrap">
<FaInstagram/>
</div>
<div className="contact-card-text">
<h3>Instagram</h3>
<p><a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer">@leostrend_official</a></p>
</div>
</article>
)}

<article className="contact-card">

<div className="contact-icon-wrap">
<FaMapMarkerAlt/>
</div>

<div className="contact-card-text">
<h3>Location</h3>
<p>Tirupati, India</p>
</div>

</article>
<article className="contact-card contact-hours-card">

<div className="contact-icon-wrap">
<FaClock/>
</div>

<div className="contact-card-text">
<h3>Support Hours</h3>
<p>Mon – Sat, 10:00 AM to 7:00 PM</p>
</div>

</article>

</div>

<div className="contact-form-card">

<div className="contact-form-head">
<h2>Send Message</h2>
<p>Tell us what you need. Sending opens WhatsApp with your message ready to go.</p>
</div>

<form className="contact-form" onSubmit={handleSubmit} noValidate>

<div className="input-row">
<div className="input-group">
<label htmlFor="contact-name">Your Name</label>
<input id="contact-name" type="text" placeholder="Enter your full name" value={form.name} onChange={update("name")} autoComplete="name" required/>
</div>

<div className="input-group">
<label htmlFor="contact-email">Email Address</label>
<input id="contact-email" type="email" placeholder="name@email.com" value={form.email} onChange={update("email")} autoComplete="email"/>
</div>
</div>

<div className="input-group">
<label htmlFor="contact-subject">Subject</label>
<input id="contact-subject" type="text" placeholder="Order issue, product question, collaboration" value={form.subject} onChange={update("subject")}/>
</div>

<div className="input-group">
<label htmlFor="contact-message">Message</label>
<textarea id="contact-message" placeholder="Write your message" value={form.message} onChange={update("message")} required></textarea>
</div>

{formError && <p className="contact-form-error" role="alert">{formError}</p>}

<button type="submit" className="contact-submit-btn">
{WHATSAPP_NUMBER ? <FaWhatsapp aria-hidden="true"/> : <FaPaperPlane aria-hidden="true"/>}
{WHATSAPP_NUMBER ? "Send on WhatsApp" : "Send Message"}
</button>

</form>

</div>

</div>

</div>

);

}

export default Contact;