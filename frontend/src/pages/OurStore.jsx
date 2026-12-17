
import React from "react";

const STORE_ADDRESS =
    "Beside Hai Hotel, Agraharam, Eluru-1, Andhra Pradesh, India";

const MAP_URL =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(STORE_ADDRESS);

// Add your WhatsApp number with country code.
// Example: 919876543210
const WHATSAPP_NUMBER = "";

// Update with your actual store details.
const STORE_PHONE = "Contact number coming soon";
const STORE_HOURS = "Monday – Sunday | 10:00 AM – 9:00 PM";

const storeImages = [
    {
        image:
            "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000&q=85",
        title: "Our Store",
        description: "A welcoming shopping experience",
    },
    {
        image:
            "https://images.unsplash.com/photo-1445205170230-053b83016050?w=1000&q=85",
        title: "Fashion Collections",
        description: "Explore styles for every occasion",
    },
    {
        image:
            "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1000&q=85",
        title: "Women's Fashion",
        description: "Discover your favourite looks",
    },
    {
        image:
            "https://images.unsplash.com/photo-1551232864-3f0890e580d9?w=1000&q=85",
        title: "Latest Trends",
        description: "Fashion that inspires",
    },
    {
        image:
            "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=1000&q=85",
        title: "Shopping Experience",
        description: "Find something you love",
    },
    {
        image:
            "https://images.unsplash.com/photo-1490114538077-0a7f8cb49891?w=1000&q=85",
        title: "Style & Comfort",
        description: "Everyday fashion essentials",
    },
];

const OurStore = () => {
    const whatsappUrl = WHATSAPP_NUMBER
        ? `https://wa.me/${WHATSAPP_NUMBER}`
        : null;

    return (
        <>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&display=swap');

        .os-page {
          --pink: #F0009A;
          --rose: #D4145A;
          --navy: #123B63;
          --white: #FFFFFF;
          --soft-pink: #FFF5FA;
          --charcoal: #252525;
          --muted: #686875;
          --border: #F2DCE8;

          width: 100%;
          background: var(--white);
          color: var(--navy);
          font-family: 'DM Sans', sans-serif;
          overflow: hidden;
        }

        .os-page *,
        .os-page *::before,
        .os-page *::after {
          box-sizing: border-box;
        }

        /* HERO */

        .os-hero {
          min-height: 460px;
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 75px 20px;
          position: relative;
          background:
            linear-gradient(
              rgba(18, 59, 99, .72),
              rgba(18, 59, 99, .78)
            ),
            url("https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1800&q=90")
            center 48% / cover no-repeat;
        }

        .os-hero-content {
          max-width: 780px;
          color: white;
          position: relative;
          z-index: 1;
        }

        .os-eyebrow {
          color: var(--rose);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 4px;
          text-transform: uppercase;
        }

        .os-hero .os-eyebrow {
          color: #FFB9DF;
        }

        .os-hero h1 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(43px, 7vw, 76px);
          line-height: 1.08;
          font-weight: 400;
          margin: 22px 0;
          color: white;
        }

        .os-hero p {
          color: #FCEAF4;
          font-size: 16px;
          line-height: 1.9;
          max-width: 620px;
          margin: auto;
        }

        /* INTRO */

        .os-intro {
          text-align: center;
          padding: 85px 22px 65px;
          max-width: 900px;
          margin: auto;
        }

        .os-intro h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(32px, 4vw, 48px);
          font-weight: 400;
          line-height: 1.2;
          margin: 17px 0;
          color: var(--navy);
        }

        .os-intro p {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.9;
          max-width: 700px;
          margin: auto;
        }

        /* GALLERY */

        .os-gallery {
          max-width: 1350px;
          margin: auto;
          padding: 25px 35px 95px;
        }

        .os-gallery-heading {
          text-align: center;
          margin-bottom: 38px;
        }

        .os-gallery-heading h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(30px, 4vw, 43px);
          font-weight: 400;
          margin: 15px 0 10px;
          color: var(--navy);
        }

        .os-gallery-heading p {
          font-size: 14px;
          color: var(--muted);
          line-height: 1.7;
        }

        .os-gallery-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 22px;
        }

        .os-gallery-card {
          position: relative;
          height: 340px;
          overflow: hidden;
          background: var(--soft-pink);
          border: 1px solid var(--border);
          border-radius: 3px;
        }

        .os-gallery-card img {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: cover;
          transition: transform .65s ease;
        }

        .os-gallery-card:hover img {
          transform: scale(1.07);
        }

        .os-gallery-overlay {
          position: absolute;
          inset: 35% 0 0;
          display: flex;
          flex-direction: column;
          justify-content: flex-end;
          padding: 25px;
          background: linear-gradient(
            transparent,
            rgba(18, 59, 99, .90)
          );
          color: white;
        }

        .os-gallery-overlay h3 {
          font-family: 'Playfair Display', serif;
          font-size: 24px;
          font-weight: 400;
          margin: 0 0 7px;
          color: white;
        }

        .os-gallery-overlay p {
          color: #FCEAF4;
          font-size: 13px;
          margin: 0;
        }

        /* LOCATION */

        .os-location {
          background: var(--soft-pink);
          padding: 85px 4%;
          border-top: 1px solid var(--border);
          border-bottom: 1px solid var(--border);
        }

        .os-location-inner {
          max-width: 1350px;
          margin: auto;
          display: grid;
          grid-template-columns: .85fr 1.15fr;
          gap: 55px;
          align-items: stretch;
        }

        .os-location-content {
          padding: 10px 0 10px 32px;
          border-left: 3px solid var(--pink);
        }

        .os-location-content h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(38px, 4.3vw, 57px);
          line-height: 1.08;
          font-weight: 400;
          color: var(--navy);
          margin: 20px 0 25px;
        }

        .os-location-description {
          color: var(--muted);
          font-size: 17px;
          line-height: 1.9;
          margin-bottom: 40px;
        }

        .os-detail {
          display: flex;
          gap: 17px;
          align-items: flex-start;
          padding: 23px 0;
          border-top: 1px solid var(--border);
        }

        .os-detail-icon {
          color: var(--rose);
          font-size: 22px;
          min-width: 23px;
          text-align: center;
        }

        .os-detail-label {
          color: var(--rose);
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          margin-bottom: 9px;
        }

        .os-detail-value {
          color: var(--navy);
          font-size: 16px;
          line-height: 1.8;
          overflow-wrap: anywhere;
        }

        .os-location-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 28px;
        }

        .os-action {
          min-height: 51px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          padding: 15px 22px;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          transition: .3s ease;
        }

        .os-action-primary {
          background: var(--navy);
          color: white;
          border: 1px solid var(--navy);
        }

        .os-action-secondary {
          background: white;
          border: 1px solid var(--pink);
          color: var(--rose);
        }

        .os-action:hover {
          background: var(--pink);
          border-color: var(--pink);
          color: white;
          transform: translateY(-2px);
        }

        /* MAP PANEL */

        .os-map-panel {
          min-height: 590px;
          background-color: white;
          background-image:
            linear-gradient(
              rgba(240, 0, 154, .07) 1px,
              transparent 1px
            ),
            linear-gradient(
              90deg,
              rgba(240, 0, 154, .07) 1px,
              transparent 1px
            );
          background-size: 60px 60px;
          border: 1px solid var(--border);
          display: flex;
          align-items: center;
          justify-content: center;
          text-align: center;
          padding: 30px;
        }

        .os-map-content {
          max-width: 460px;
        }

        .os-map-pin {
          width: 72px;
          height: 72px;
          border-radius: 50%;
          background: var(--navy);
          color: white;
          border: 4px solid #F8C2E0;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 32px;
          font-size: 30px;
        }

        .os-map-content h3 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(23px, 3vw, 30px);
          font-weight: 400;
          color: var(--navy);
          margin: 0 0 14px;
        }

        .os-map-content p {
          color: var(--muted);
          font-size: 15px;
          line-height: 1.8;
          margin-bottom: 35px;
        }

        .os-map-link {
          display: inline-block;
          color: var(--rose);
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 3px;
          padding-bottom: 13px;
          border-bottom: 2px solid var(--pink);
          transition: .3s;
        }

        .os-map-link:hover {
          color: var(--navy);
          letter-spacing: 3.5px;
        }

        /* FINAL CTA */

        .os-bottom {
          padding: 90px 20px;
          background: var(--navy);
          text-align: center;
          color: white;
          border-top: 5px solid var(--pink);
        }

        .os-bottom .os-eyebrow {
          color: #FF8ACD;
        }

        .os-bottom h2 {
          font-family: 'Playfair Display', serif;
          font-size: clamp(32px, 4vw, 47px);
          font-weight: 400;
          margin: 17px 0;
          color: white;
        }

        .os-bottom p {
          max-width: 600px;
          margin: auto;
          color: #E8EDF5;
          font-size: 15px;
          line-height: 1.9;
        }

        .os-bottom-link {
          display: inline-block;
          margin-top: 28px;
          padding: 15px 27px;
          background: var(--pink);
          border: 1px solid var(--pink);
          color: white;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          letter-spacing: 2px;
          transition: .3s;
        }

        .os-bottom-link:hover {
          background: white;
          border-color: white;
          color: var(--navy);
        }

        /* RESPONSIVE */

        @media (max-width: 950px) {
          .os-location-inner {
            grid-template-columns: 1fr;
            gap: 40px;
          }

          .os-map-panel {
            min-height: 420px;
          }
        }

        @media (max-width: 760px) {
          .os-gallery {
            padding: 20px 20px 65px;
          }

          .os-gallery-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 15px;
          }

          .os-gallery-card {
            height: 290px;
          }
        }

        @media (max-width: 520px) {
          .os-hero {
            min-height: 360px;
            padding: 55px 20px;
          }

          .os-hero p {
            font-size: 14px;
          }

          .os-intro {
            padding: 60px 22px 45px;
          }

          .os-gallery-grid {
            grid-template-columns: 1fr;
          }

          .os-gallery-card {
            height: 310px;
          }

          .os-location {
            padding: 60px 20px;
          }

          .os-location-content {
            padding-left: 20px;
          }

          .os-location-description {
            font-size: 15px;
          }

          .os-location-actions {
            flex-direction: column;
          }

          .os-action {
            width: 100%;
          }

          .os-map-panel {
            min-height: 350px;
            padding: 20px;
          }

          .os-bottom {
            padding: 65px 20px;
          }
        }
      `}</style>

            <main className="os-page">

                {/* HERO */}
                <section className="os-hero">
                    <div className="os-hero-content">
                        <span className="os-eyebrow">
                            WELCOME TO SNEHA'S DENIM
                        </span>

                        <h1>Experience Our Store</h1>

                        <p>
                            Discover fashion, explore our collections and enjoy
                            a wonderful shopping experience at Sneha's Denim.
                        </p>
                    </div>
                </section>

                {/* INTRODUCTION */}
                <section className="os-intro">
                    <span className="os-eyebrow">OUR STORE</span>

                    <h2>
                        A Place Where Style
                        <br />
                        Meets Comfort
                    </h2>

                    <p>
                        Step into Sneha's Denim and explore a world of fashion.
                        From everyday essentials to stylish collections, we
                        welcome you to discover something special.
                    </p>
                </section>

                {/* STORE GALLERY */}
                <section className="os-gallery">
                    <div className="os-gallery-heading">
                        <span className="os-eyebrow">INSIDE SNEHA'S DENIM</span>

                        <h2>Explore Our Store</h2>

                        <p>
                            A glimpse of fashion, collections and shopping inspiration.
                        </p>
                    </div>

                    <div className="os-gallery-grid">
                        {storeImages.map((item, index) => (
                            <article className="os-gallery-card" key={index}>
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    loading="lazy"
                                />

                                <div className="os-gallery-overlay">
                                    <h3>{item.title}</h3>
                                    <p>{item.description}</p>
                                </div>
                            </article>
                        ))}
                    </div>
                </section>

                {/* STORE LOCATION */}
                <section className="os-location">
                    <div className="os-location-inner">

                        <div className="os-location-content">
                            <span className="os-eyebrow">VISIT US</span>

                            <h2>
                                Everything you need
                                <br />
                                to find us.
                            </h2>

                            <p className="os-location-description">
                                We are on the main stretch in Eluru, right beside
                                Hotel Hai. Visit Sneha's Denim and explore our
                                collections. Please confirm parking availability
                                when you visit.
                            </p>

                            {/* ADDRESS */}
                            <div className="os-detail">
                                <span className="os-detail-icon">⌖</span>
                                <div>
                                    <div className="os-detail-label">ADDRESS</div>
                                    <div className="os-detail-value">
                                        Beside Hai Hotel, Agraharam,
                                        <br />
                                        Eluru-1, Andhra Pradesh, India.
                                    </div>
                                </div>
                            </div>

                            {/* CONTACT */}
                            <div className="os-detail">
                                <span className="os-detail-icon">♧</span>
                                <div>
                                    <div className="os-detail-label">
                                        CONTACT NUMBER
                                    </div>
                                    <div className="os-detail-value">
                                        {STORE_PHONE}
                                    </div>
                                </div>
                            </div>

                            {/* OPENING HOURS */}
                            <div className="os-detail">
                                <span className="os-detail-icon">◷</span>
                                <div>
                                    <div className="os-detail-label">
                                        OPENING HOURS
                                    </div>
                                    <div className="os-detail-value">
                                        {STORE_HOURS}
                                    </div>
                                </div>
                            </div>

                            {/* ACTIONS */}
                            <div className="os-location-actions">
                                <a
                                    href={MAP_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="os-action os-action-primary"
                                >
                                    GET DIRECTIONS ↗
                                </a>

                                {whatsappUrl && (
                                    <a
                                        href={whatsappUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="os-action os-action-secondary"
                                    >
                                        WHATSAPP US
                                    </a>
                                )}
                            </div>
                        </div>

                        {/* MAP PANEL */}
                        <div className="os-map-panel">
                            <div className="os-map-content">
                                <div className="os-map-pin">⌖</div>

                                <h3>Beside Hotel Hai, Eluru</h3>

                                <p>
                                    Find Sneha's Denim in Agraharam, Eluru.
                                    Open the live map for directions to our store.
                                </p>

                                <a
                                    href={MAP_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="os-map-link"
                                >
                                    OPEN IN GOOGLE MAPS ↗
                                </a>
                            </div>
                        </div>

                    </div>
                </section>

                {/* FOOTER CTA */}
                <section className="os-bottom">
                    <span className="os-eyebrow">SNEHA'S DENIM</span>

                    <h2>We Can't Wait to Welcome You!</h2>

                    <p>
                        Visit our store in Eluru and discover your favourite
                        styles. Your next shopping experience starts here.
                    </p>

                    <a
                        href={MAP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="os-bottom-link"
                    >
                        FIND OUR STORE ↗
                    </a>
                </section>

            </main>
        </>
    );
};

export default OurStore;
