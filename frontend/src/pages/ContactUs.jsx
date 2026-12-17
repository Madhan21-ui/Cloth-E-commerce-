
import React, { useState } from "react";

const STORE_ADDRESS =
  "Beside Hai Hotel, Agraharam, Eluru-1, Andhra Pradesh, India";

const MAP_URL =
  "https://www.google.com/maps/search/?api=1&query=" +
  encodeURIComponent(STORE_ADDRESS);

// Replace these with your actual store details.
const STORE_PHONE = "";
const STORE_EMAIL = "";
const WHATSAPP_NUMBER = ""; // Example: 919876543210

const ContactUs = () => {
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
  });

  const [errors, setErrors] = useState({});

  const updateForm = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setErrors((previous) => ({
      ...previous,
      [name]: "",
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Please enter your name.";
    if (!form.email.trim()) {
      newErrors.email = "Please enter your email.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    if (!form.message.trim()) {
      newErrors.message = "Please enter your message.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) return;

    if (!STORE_EMAIL) {
      alert(
        "Thank you for contacting Sneha's Denim! Please configure the store email address to send this message."
      );
      return;
    }

    const subject = encodeURIComponent(
      form.subject || "Website enquiry - Sneha's Denim"
    );

    const body = encodeURIComponent(
      `Name: ${form.name}\n` +
      `Email: ${form.email}\n` +
      `Phone: ${form.phone || "Not provided"}\n\n` +
      `Message:\n${form.message}`
    );

    window.location.href =
      `mailto:${STORE_EMAIL}?subject=${subject}&body=${body}`;
  };

  const whatsappUrl = WHATSAPP_NUMBER
    ? `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
        "Hello Sneha's Denim! I would like to know more about your collections."
      )}`
    : null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap');

        .cu-page {
          --pink: #F0009A;
          --rose: #D4145A;
          --navy: #123B63;
          --white: #FFFFFF;
          --soft-pink: #FFF5FA;
          --charcoal: #252525;
          --muted: #686875;
          --border: #F2DCE8;

          background: var(--white);
          color: var(--navy);
          font-family: 'DM Sans', sans-serif;
          width: 100%;
          overflow: hidden;
        }

        .cu-page *,
        .cu-page *::before,
        .cu-page *::after {
          box-sizing: border-box;
        }

        /* HERO */

        .cu-hero {
          min-height: 370px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 65px 20px;
          position: relative;
          background:
            linear-gradient(
              rgba(18, 59, 99, .78),
              rgba(18, 59, 99, .82)
            ),
            url("https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800&q=85")
            center / cover no-repeat;
        }

        .cu-hero-content {
          max-width: 750px;
          color: white;
        }

        .cu-eyebrow {
          color: var(--rose);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 4px;
          text-transform: uppercase;
        }

        .cu-hero .cu-eyebrow {
          color: #FFB9DF;
        }

        .cu-hero h1 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(43px, 7vw, 70px);
          font-weight: 400;
          line-height: 1.1;
          margin: 20px 0;
          color: white;
        }

        .cu-hero p {
          color: #FCEAF4;
          font-size: 15px;
          line-height: 1.9;
          max-width: 600px;
          margin: auto;
        }

        /* INTRO */

        .cu-intro {
          text-align: center;
          padding: 75px 20px 45px;
        }

        .cu-intro h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(32px, 4vw, 46px);
          font-weight: 400;
          color: var(--navy);
          margin: 15px 0;
        }

        .cu-intro p {
          max-width: 650px;
          margin: auto;
          color: var(--muted);
          font-size: 15px;
          line-height: 1.9;
        }

        /* MAIN CONTENT */

        .cu-main {
          max-width: 1250px;
          margin: 0 auto;
          padding: 35px 30px 90px;
          display: grid;
          grid-template-columns: .9fr 1.1fr;
          gap: 45px;
          align-items: stretch;
        }

        /* CONTACT INFORMATION */

        .cu-info {
          background: var(--soft-pink);
          padding: 42px 35px;
          border-top: 4px solid var(--pink);
        }

        .cu-info h3 {
          font-family: 'Playfair Display', serif;
          font-size: 32px;
          font-weight: 400;
          color: var(--navy);
          margin: 15px 0;
        }

        .cu-info-description {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.9;
          margin-bottom: 30px;
        }

        .cu-info-item {
          display: flex;
          gap: 17px;
          padding: 22px 0;
          border-top: 1px solid var(--border);
        }

        .cu-info-icon {
          flex-shrink: 0;
          width: 43px;
          height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
          color: var(--rose);
          border: 1px solid var(--border);
          border-radius: 50%;
          font-size: 19px;
        }

        .cu-info-label {
          color: var(--rose);
          font-size: 10px;
          font-weight: 700;
          letter-spacing: 2px;
          margin: 3px 0 8px;
        }

        .cu-info-value {
          color: var(--navy);
          font-size: 14px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .cu-info-value a {
          color: var(--navy);
          text-decoration: none;
        }

        .cu-info-value a:hover {
          color: var(--rose);
        }

        .cu-info-button {
          display: inline-flex;
          margin-top: 25px;
          padding: 15px 22px;
          background: var(--navy);
          color: white;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          transition: .3s;
        }

        .cu-info-button:hover {
          background: var(--pink);
          color: white;
        }

        /* CONTACT FORM */

        .cu-form-wrapper {
          padding: 35px 10px;
        }

        .cu-form-wrapper h3 {
          font-family: 'Playfair Display', serif;
          font-size: 35px;
          font-weight: 400;
          color: var(--navy);
          margin: 14px 0;
        }

        .cu-form-description {
          color: var(--muted);
          font-size: 14px;
          line-height: 1.8;
          margin-bottom: 30px;
        }

        .cu-form {
          display: flex;
          flex-direction: column;
          gap: 19px;
        }

        .cu-form-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 17px;
        }

        .cu-field {
          display: flex;
          flex-direction: column;
          gap: 9px;
        }

        .cu-field label {
          color: var(--navy);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 1.5px;
        }

        .cu-field input,
        .cu-field textarea,
        .cu-field select {
          width: 100%;
          border: 1px solid #E7DDE3;
          background: #FFFCFE;
          padding: 14px 15px;
          color: var(--charcoal);
          font-family: inherit;
          font-size: 14px;
          outline: none;
          border-radius: 0;
          transition: .25s;
        }

        .cu-field input:focus,
        .cu-field textarea:focus,
        .cu-field select:focus {
          border-color: var(--pink);
          box-shadow: 0 0 0 3px rgba(240, 0, 154, .08);
        }

        .cu-field textarea {
          min-height: 135px;
          resize: vertical;
        }

        .cu-field input::placeholder,
        .cu-field textarea::placeholder {
          color: #A5A0A6;
        }

        .cu-error {
          color: #C81050;
          font-size: 12px;
        }

        .cu-submit {
          min-height: 53px;
          padding: 15px 25px;
          background: var(--pink);
          border: 1px solid var(--pink);
          color: white;
          font-family: inherit;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          cursor: pointer;
          transition: .3s;
        }

        .cu-submit:hover {
          background: var(--navy);
          border-color: var(--navy);
        }

        /* MAP */

        .cu-map-section {
          padding: 75px 4%;
          background: var(--soft-pink);
          border-top: 1px solid var(--border);
        }

        .cu-map-heading {
          text-align: center;
          margin-bottom: 35px;
        }

        .cu-map-heading h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(30px, 4vw, 43px);
          font-weight: 400;
          color: var(--navy);
          margin: 15px 0;
        }

        .cu-map-container {
          max-width: 1250px;
          height: 410px;
          margin: auto;
          border: 1px solid var(--border);
          background: white;
          overflow: hidden;
        }

        .cu-map-container iframe {
          width: 100%;
          height: 100%;
          border: 0;
        }

        .cu-map-fallback {
          max-width: 1250px;
          margin: 18px auto 0;
          text-align: center;
        }

        .cu-map-fallback a {
          color: var(--rose);
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 2px;
          text-decoration: none;
          border-bottom: 1px solid var(--pink);
          padding-bottom: 7px;
        }

        /* BOTTOM CTA */

        .cu-bottom {
          padding: 75px 20px;
          background: var(--navy);
          border-top: 5px solid var(--pink);
          text-align: center;
          color: white;
        }

        .cu-bottom .cu-eyebrow {
          color: #FFB9DF;
        }

        .cu-bottom h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(30px, 4vw, 44px);
          font-weight: 400;
          margin: 17px 0;
          color: white;
        }

        .cu-bottom p {
          color: #E8EDF5;
          max-width: 600px;
          margin: auto;
          font-size: 14px;
          line-height: 1.9;
        }

        .cu-bottom-link {
          display: inline-block;
          margin-top: 27px;
          padding: 15px 25px;
          background: var(--pink);
          border: 1px solid var(--pink);
          color: white;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          transition: .3s;
        }

        .cu-bottom-link:hover {
          background: white;
          border-color: white;
          color: var(--navy);
        }

        /* RESPONSIVE */

        @media (max-width: 850px) {
          .cu-main {
            grid-template-columns: 1fr;
            gap: 25px;
          }

          .cu-form-wrapper {
            padding: 35px 5px;
          }
        }

        @media (max-width: 550px) {
          .cu-hero {
            min-height: 320px;
          }

          .cu-intro {
            padding: 55px 20px 30px;
          }

          .cu-main {
            padding: 25px 18px 60px;
          }

          .cu-info {
            padding: 30px 22px;
          }

          .cu-form-row {
            grid-template-columns: 1fr;
          }

          .cu-map-section {
            padding: 55px 18px;
          }

          .cu-map-container {
            height: 320px;
          }

          .cu-bottom {
            padding: 60px 20px;
          }
        }
      `}</style>

      <main className="cu-page">

        {/* HERO */}
        <section className="cu-hero">
          <div className="cu-hero-content">
            <span className="cu-eyebrow">
              SNEHA'S DENIM
            </span>

            <h1>Get in Touch</h1>

            <p>
              We'd love to hear from you. Have a question about our
              collections or need assistance? We're here to help.
            </p>
          </div>
        </section>

        {/* INTRO */}
        <section className="cu-intro">
          <span className="cu-eyebrow">CONTACT US</span>

          <h2>Let's Start a Conversation</h2>

          <p>
            Your experience matters to us. Reach out to Sneha's Denim
            for enquiries, collection details or any assistance.
            We look forward to hearing from you.
          </p>
        </section>

        {/* CONTACT DETAILS AND FORM */}
        <section className="cu-main">

          {/* CONTACT INFORMATION */}
          <aside className="cu-info">
            <span className="cu-eyebrow">REACH OUT TO US</span>

            <h3>We are here for you.</h3>

            <p className="cu-info-description">
              Connect with us or visit our store in Eluru.
              We'd be happy to assist you.
            </p>

            <div className="cu-info-item">
              <div className="cu-info-icon">⌖</div>

              <div>
                <div className="cu-info-label">OUR ADDRESS</div>

                <div className="cu-info-value">
                  Beside Hai Hotel, Agraharam,
                  <br />
                  Eluru-1, Andhra Pradesh, India.
                </div>
              </div>
            </div>

            <div className="cu-info-item">
              <div className="cu-info-icon">☎</div>

              <div>
                <div className="cu-info-label">CALL US</div>

                <div className="cu-info-value">
                  {STORE_PHONE ? (
                    <a href={`tel:${STORE_PHONE}`}>
                      {STORE_PHONE}
                    </a>
                  ) : (
                    "Contact number coming soon"
                  )}
                </div>
              </div>
            </div>

            <div className="cu-info-item">
              <div className="cu-info-icon">✉</div>

              <div>
                <div className="cu-info-label">EMAIL US</div>

                <div className="cu-info-value">
                  {STORE_EMAIL ? (
                    <a href={`mailto:${STORE_EMAIL}`}>
                      {STORE_EMAIL}
                    </a>
                  ) : (
                    "Email address coming soon"
                  )}
                </div>
              </div>
            </div>

            <div className="cu-info-item">
              <div className="cu-info-icon">◷</div>

              <div>
                <div className="cu-info-label">STORE HOURS</div>

                <div className="cu-info-value">
                  Monday – Sunday
                  <br />
                  10:00 AM – 9:00 PM
                </div>
              </div>
            </div>

            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cu-info-button"
            >
              GET DIRECTIONS ↗
            </a>
          </aside>

          {/* CONTACT FORM */}
          <div className="cu-form-wrapper">
            <span className="cu-eyebrow">SEND US A MESSAGE</span>

            <h3>How can we help you?</h3>

            <p className="cu-form-description">
              Fill in the details below and let us know how we can
              assist you.
            </p>

            <form className="cu-form" onSubmit={handleSubmit} noValidate>

              <div className="cu-form-row">
                <div className="cu-field">
                  <label htmlFor="cu-name">YOUR NAME *</label>

                  <input
                    id="cu-name"
                    name="name"
                    value={form.name}
                    onChange={updateForm}
                    placeholder="Enter your name"
                  />

                  {errors.name && (
                    <span className="cu-error">{errors.name}</span>
                  )}
                </div>

                <div className="cu-field">
                  <label htmlFor="cu-email">EMAIL ADDRESS *</label>

                  <input
                    id="cu-email"
                    name="email"
                    type="email"
                    value={form.email}
                    onChange={updateForm}
                    placeholder="Enter your email"
                  />

                  {errors.email && (
                    <span className="cu-error">{errors.email}</span>
                  )}
                </div>
              </div>

              <div className="cu-form-row">
                <div className="cu-field">
                  <label htmlFor="cu-phone">PHONE NUMBER</label>

                  <input
                    id="cu-phone"
                    name="phone"
                    type="tel"
                    value={form.phone}
                    onChange={updateForm}
                    placeholder="Enter your phone number"
                  />
                </div>

                <div className="cu-field">
                  <label htmlFor="cu-subject">SUBJECT</label>

                  <select
                    id="cu-subject"
                    name="subject"
                    value={form.subject}
                    onChange={updateForm}
                  >
                    <option value="">Select an enquiry</option>
                    <option value="Women's Wear">Women's Wear</option>
                    <option value="Fashion Collections">Fashion Collections</option>
                    <option value="Store Enquiry">Store Enquiry</option>
                    <option value="Product Availability">Product Availability</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="cu-field">
                <label htmlFor="cu-message">YOUR MESSAGE *</label>

                <textarea
                  id="cu-message"
                  name="message"
                  value={form.message}
                  onChange={updateForm}
                  placeholder="Write your message here..."
                />

                {errors.message && (
                  <span className="cu-error">{errors.message}</span>
                )}
              </div>

              <button type="submit" className="cu-submit">
                SEND MESSAGE →
              </button>

            </form>
          </div>
        </section>

        {/* GOOGLE MAP */}
        <section className="cu-map-section">
          <div className="cu-map-heading">
            <span className="cu-eyebrow">FIND OUR STORE</span>

            <h2>Come Visit Us in Eluru</h2>
          </div>

          <div className="cu-map-container">
            <iframe
              title="Sneha's Denim Store Location"
              src={
                "https://maps.google.com/maps?q=" +
                encodeURIComponent(STORE_ADDRESS) +
                "&output=embed"
              }
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>

          <div className="cu-map-fallback">
            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
            >
              OPEN DIRECTIONS IN GOOGLE MAPS ↗
            </a>
          </div>
        </section>

        {/* WHATSAPP CTA */}
        <section className="cu-bottom">
          <span className="cu-eyebrow">WE ARE JUST A MESSAGE AWAY</span>

          <h2>Let's Connect!</h2>

          <p>
            Have questions about our collections? Visit our store
            or contact Sneha's Denim. We look forward to welcoming you.
          </p>

          {whatsappUrl ? (
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="cu-bottom-link"
            >
              CHAT WITH US ON WHATSAPP ↗
            </a>
          ) : (
            <a
              href={MAP_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="cu-bottom-link"
            >
              VISIT OUR STORE ↗
            </a>
          )}
        </section>

      </main>
    </>
  );
};

export default ContactUs;
