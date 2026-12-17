import { useState } from "react";
import { Link } from "react-router-dom";
import {
    ArrowRight,
    ArrowUpRight,
    ShoppingBag,
    Users,
    Shirt,
    Sparkles,
    Sofa,
    Wallet,
    Handshake,
    MapPin,
    Phone,
    Clock,
    MessageCircle,
} from "lucide-react";

import "./DenimHome.css";

/* =====================================================
   SNEHA'S DENIM - HOME PAGE
   Shared Navbar and Footer are provided by MainLayout.
===================================================== */

// Replace these demo details with verified store details.
const PHONE_DISPLAY = "+91 90000 00000";
const WHATSAPP_NUMBER = "919000000000";

const ADDRESS =
    "Beside Hotel Hai, Agraharam, Eluru-1, Andhra Pradesh, India";

const HOURS = "Monday – Sunday · 10:00 AM – 9:00 PM";

const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

const MAPS_URL =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent("Beside Hotel Hai, Agraharam, Eluru, Andhra Pradesh, India");

/* Images */
const IMAGES = {
    hero: "https://images.unsplash.com/photo-1529156069898-49953e39b3ac?auto=format&fit=crop&w=1800&q=85",

    heroCard:
        "https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=85",

    about:
        "https://images.unsplash.com/photo-1511895426328-dc8714191300?auto=format&fit=crop&w=1100&q=85",

    stitch:
        "https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=85",

    men:
        "https://images.unsplash.com/photo-1516257984-b1b4d707412e?auto=format&fit=crop&w=900&q=85",

    women:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=900&q=85",

    kids:
        "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=900&q=85",

    home:
        "https://images.unsplash.com/photo-1631049307264-da0ec9d70304?auto=format&fit=crop&w=900&q=85",

    featuredLarge:
        "https://images.unsplash.com/photo-1496747611176-843222e1e57c?auto=format&fit=crop&w=1200&q=85",

    featuredSmall:
        "https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=900&q=85",

    banner:
        "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1800&q=85",

    store:
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=85",
};

/* Collections */
const collections = [
    {
        number: "01",
        count: "MEN",
        department: "Men",
        name: "Men's Wear",
        text: "Everyday essentials, denim and styles made for him.",
        image: IMAGES.men,
    },
    {
        number: "02",
        count: "WOMEN",
        department: "Women",
        name: "Women's Wear",
        text: "Beautiful styles, versatile fashion and everyday comfort.",
        image: IMAGES.women,
    },
    {
        number: "03",
        count: "KIDS",
        department: "Kids",
        name: "Kids' Wear",
        text: "Comfortable and playful styles for little personalities.",
        image: IMAGES.kids,
    },
    {
        number: "04",
        count: "HOME",
        department: "Home",
        name: "Home Essentials",
        text: "Bedsheets, towels, blankets and everyday home comforts.",
        image: IMAGES.home,
    },
];

/* Explore items
   Edit names, text and images to match your real products.
   `department` must match the department names used on /shop. */
const ITEM_TABS = ["All", "Men", "Women", "Kids", "Home"];

const exploreItems = [
    {
        department: "Men",
        name: "Jeans & Denim",
        text: "Classic fits for everyday wear.",
        image: IMAGES.men,
    },
    {
        department: "Men",
        name: "Shirts & T-Shirts",
        text: "Easy, comfortable and ready for any day.",
        image: IMAGES.stitch,
    },
    {
        department: "Women",
        name: "Tops & Kurtis",
        text: "Versatile styles for work and weekends.",
        image: IMAGES.women,
    },
    {
        department: "Women",
        name: "Dresses & Ethnic Wear",
        text: "Pretty picks for festive moments.",
        image: IMAGES.featuredLarge,
    },
    {
        department: "Kids",
        name: "Kids' Everyday Wear",
        text: "Soft, playful and made to move.",
        image: IMAGES.kids,
    },
    {
        department: "Kids",
        name: "Party & Festive Wear",
        text: "Little outfits for big celebrations.",
        image: IMAGES.heroCard,
    },
    {
        department: "Home",
        name: "Bedsheets",
        text: "Fresh, cosy designs for every bedroom.",
        image: IMAGES.home,
    },
    {
        department: "Home",
        name: "Towels & Blankets",
        text: "Warm, soft and made for comfort.",
        image: IMAGES.featuredSmall,
    },
];

/* Why choose Sneha Denim */
const reasons = [
    {
        icon: Users,
        title: "For Every Generation",
        text: "Fashion and essentials for men, women and children, all in one place.",
    },
    {
        icon: Shirt,
        title: "Thoughtfully Selected",
        text: "Collections selected with attention to comfort, fabric and everyday style.",
    },
    {
        icon: Sparkles,
        title: "Everyday Style",
        text: "Versatile pieces for daily wear, celebrations and special moments.",
    },
    {
        icon: Sofa,
        title: "Comfort Beyond Fashion",
        text: "Home essentials that bring comfort and warmth to everyday living.",
    },
    {
        icon: Wallet,
        title: "Value for Everyone",
        text: "A welcoming collection of choices for different needs and budgets.",
    },
    {
        icon: Handshake,
        title: "A Friendly Experience",
        text: "Visit our store and enjoy a helpful, welcoming shopping experience.",
    },
];

const visitPoints = [
    "Explore men's and women's fashion.",
    "Discover comfortable kidswear.",
    "Browse bedsheets, towels and blankets.",
    "Find something special for your home.",
];

const reviews = [
    {
        quote:
            "A lovely place to explore fashion and everyday essentials for the family.",
        name: "Customer",
        place: "Eluru",
    },
    {
        quote:
            "A welcoming store with a variety of collections under one roof.",
        name: "Customer",
        place: "Andhra Pradesh",
    },
    {
        quote:
            "A convenient place to discover clothing and home essentials.",
        name: "Customer",
        place: "Eluru",
    },
];

/* Image with fallback */
function Img({ src, alt = "", className = "" }) {
    const [failed, setFailed] = useState(false);

    return (
        <div className={`sd-image-frame ${className}`}>
            {!failed ? (
                <img
                    src={src}
                    alt={alt}
                    loading="lazy"
                    onError={() => setFailed(true)}
                />
            ) : (
                <div className="sd-image-fallback">
                    <span>SNEHA'S DENIM</span>
                    <small>STYLE FOR EVERY GENERATION</small>
                </div>
            )}
        </div>
    );
}

/* Section heading */
function SectionHeading({
    eyebrow,
    title,
    description,
    centered = false,
}) {
    return (
        <div
            className={`sd-section-heading ${centered ? "is-centered" : ""
                }`}
        >
            <span className="sd-label">{eyebrow}</span>
            <h2>{title}</h2>
            {description && <p>{description}</p>}
        </div>
    );
}

function DenimHome() {
    const [activeTab, setActiveTab] = useState("All");

    const visibleItems =
        activeTab === "All"
            ? exploreItems
            : exploreItems.filter((item) => item.department === activeTab);

    return (
        <main className="sd-page">

            {/* HERO SECTION */}
            <section className="sd-hero" id="home">
                <div className="sd-hero-inner">

                    <div className="sd-hero-text">
                        <span className="sd-eyebrow">
                            <span className="sd-eyebrow-line" />
                            ELURU · FASHION & HOME
                        </span>

                        <h1>
                            Style That Brings <em>Everyone</em> Together.
                        </h1>

                        <p>
                            Discover fashion and everyday essentials for your
                            entire family at SNEHA'S DENIM.
                        </p>

                        <div className="sd-actions sd-hero-actions">
                            <Link
                                to="/shop"
                                className="sd-btn sd-btn-primary"
                            >
                                <ShoppingBag size={17} />
                                SHOP NOW
                            </Link>

                            <a
                                href="#items"
                                className="sd-btn sd-btn-outline"
                            >
                                EXPLORE ITEMS
                            </a>
                        </div>

                        <a
                            href="#contact"
                            className="sd-text-link sd-hero-visit"
                        >
                            <MapPin size={16} />
                            VISIT THE STORE
                        </a>

                        <div className="sd-hero-note">
                            <span className="sd-hero-note-icon">✦</span>
                            <span>MEN · WOMEN · KIDS · HOME</span>
                        </div>
                    </div>

                    <div className="sd-hero-media">
                        <Img
                            src={IMAGES.hero}
                            alt="Family lifestyle fashion"
                            className="sd-hero-main-image"
                        />

                        <div className="sd-hero-card">
                            <Img
                                src={IMAGES.heroCard}
                                alt="Denim fashion detail"
                            />

                            <div className="sd-hero-card-copy">
                                <span>THE SNEHA EDIT</span>
                                <p>Discover something beautiful.</p>
                            </div>
                        </div>

                        <div className="sd-hero-stamp">
                            <span>STYLE</span>
                            <strong>FOR ALL</strong>
                            <span>GENERATIONS</span>
                        </div>
                    </div>

                </div>
            </section>

            {/* BRAND INTRODUCTION */}
            <section className="sd-about" id="about">

                <div className="sd-about-media">
                    <Img
                        src={IMAGES.about}
                        alt="Family lifestyle"
                        className="sd-about-main"
                    />

                    <div className="sd-about-note">
                        <Img
                            src={IMAGES.stitch}
                            alt="Denim fabric detail"
                        />

                        <div>
                            <span>OUR PHILOSOPHY</span>
                            <h3>Style, comfort and everyday living.</h3>
                        </div>
                    </div>

                    <span className="sd-about-decoration">S</span>
                </div>

                <div className="sd-about-text">
                    <span className="sd-label">
                        THE HOUSE OF SNEHA'S DENIM
                    </span>

                    <h2>
                        A place where <em>every generation</em> finds its style.
                    </h2>

                    <p>
                        SNEHA'S DENIM brings together fashion and everyday
                        essentials for the entire family. From clothing
                        collections to home textiles, discover a variety
                        of styles in one welcoming store.
                    </p>

                    <p>
                        Whether you are refreshing your wardrobe, choosing
                        something special for your children or adding comfort
                        to your home, explore the collections at SNEHA'S DENIM.
                    </p>

                    <blockquote>
                        Four collections. One family. A style for every day.
                    </blockquote>

                    <a
                        href="/about-us"
                        className="sd-text-link"
                    >
                        DISCOVER OUR STORY
                        <ArrowRight size={16} />
                    </a>
                </div>

            </section>

            {/* COLLECTIONS */}
            <section className="sd-collections" id="collections">

                <div className="sd-collections-head">
                    <SectionHeading
                        eyebrow="DISCOVER SNEHA'S DENIM"
                        title="Everything your family loves."
                        description="Explore our four collections, thoughtfully brought together under one roof."
                    />

                    <a
                        href="/our-store"
                        className="sd-text-link"
                    >
                        EXPLORE THE STORE
                        <ArrowUpRight size={16} />
                    </a>
                </div>

                <div className="sd-collection-grid">
                    {collections.map((item) => (
                        <Link
                            to={`/shop?department=${encodeURIComponent(item.department)}`}
                            className="sd-collection-card"
                            key={item.number}
                        >
                            <Img
                                src={item.image}
                                alt={item.name}
                            />

                            <div className="sd-collection-shade" />

                            <div className="sd-collection-body">
                                <span className="sd-collection-count">
                                    {item.number} / {item.count}
                                </span>

                                <h3>{item.name}</h3>
                                <p>{item.text}</p>

                                <span className="sd-collection-link">
                                    DISCOVER MORE
                                    <ArrowUpRight size={15} />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>

            </section>

            {/* EXPLORE ITEMS */}
            <section className="sd-items" id="items">

                <div className="sd-items-head">
                    <SectionHeading
                        eyebrow="EXPLORE ITEMS"
                        title={
                            <>
                                Find your next <em>favourite.</em>
                            </>
                        }
                        description="Pick a department and browse what we have in store."
                    />

                    <Link to="/shop" className="sd-text-link">
                        VIEW ALL ITEMS
                        <ArrowUpRight size={16} />
                    </Link>
                </div>

                <div
                    className="sd-items-tabs"
                    role="tablist"
                    aria-label="Filter items by department"
                >
                    {ITEM_TABS.map((tab) => (
                        <button
                            key={tab}
                            type="button"
                            role="tab"
                            aria-selected={activeTab === tab}
                            className={`sd-items-tab ${activeTab === tab ? "is-active" : ""
                                }`}
                            onClick={() => setActiveTab(tab)}
                        >
                            {tab}
                        </button>
                    ))}
                </div>

                <div className="sd-items-grid">
                    {visibleItems.map((item) => (
                        <Link
                            to={`/shop?department=${encodeURIComponent(item.department)}`}
                            className="sd-item-card"
                            key={item.name}
                        >
                            <div className="sd-item-media">
                                <Img src={item.image} alt={item.name} />
                                <span className="sd-item-tag">
                                    {item.department}
                                </span>
                            </div>

                            <div className="sd-item-body">
                                <h3>{item.name}</h3>
                                <p>{item.text}</p>

                                <span className="sd-item-link">
                                    SHOP NOW
                                    <ArrowUpRight size={14} />
                                </span>
                            </div>
                        </Link>
                    ))}
                </div>

                <div className="sd-items-action">
                    <Link to="/shop" className="sd-btn sd-btn-primary">
                        <ShoppingBag size={17} />
                        SHOP ALL ITEMS
                    </Link>
                </div>

            </section>

            {/* FEATURED GALLERY */}
            <section className="sd-featured" id="gallery">

                <div className="sd-featured-heading">
                    <SectionHeading
                        eyebrow="A LITTLE INSPIRATION"
                        title={
                            <>
                                Beautiful details, <em>everywhere.</em>
                            </>
                        }
                        description="A glimpse of the styles, textures and everyday moments that inspire SNEHA'S DENIM."
                        centered
                    />
                </div>

                <div className="sd-featured-grid">

                    <div className="sd-featured-large-wrap">
                        <Img
                            src={IMAGES.featuredLarge}
                            alt="Fashion editorial collection"
                            className="sd-featured-large"
                        />

                        <div className="sd-featured-caption">
                            <span>01 / FASHION</span>
                            <h3>Find your everyday expression.</h3>
                        </div>
                    </div>

                    <div className="sd-featured-small-wrap">
                        <Img
                            src={IMAGES.featuredSmall}
                            alt="Fashion collection display"
                            className="sd-featured-small"
                        />

                        <div className="sd-featured-caption">
                            <span>02 / COLLECTIONS</span>
                            <h3>Made for your moments.</h3>
                        </div>
                    </div>

                </div>

                <div className="sd-featured-action">
                    <a
                        href="/our-store"
                        className="sd-text-link"
                    >
                        EXPLORE OUR STORE
                        <ArrowUpRight size={16} />
                    </a>
                </div>

            </section>

            {/* WHY CHOOSE US */}
            <section className="sd-why">

                <div className="sd-why-title">
                    <span className="sd-label">
                        WHY SNEHA'S DENIM
                    </span>

                    <h2>
                        A little something <em>for everyone.</em>
                    </h2>

                    <p>
                        More than collections, it is about bringing together
                        the things families need and love.
                    </p>
                </div>

                <div className="sd-why-grid">
                    {reasons.map((reason, index) => {
                        const Icon = reason.icon;

                        return (
                            <article
                                className="sd-why-item"
                                key={reason.title}
                            >
                                <div className="sd-why-top">
                                    <div className="sd-why-icon">
                                        <Icon size={23} strokeWidth={1.7} />
                                    </div>

                                    <span>
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                </div>

                                <h3>{reason.title}</h3>
                                <p>{reason.text}</p>
                            </article>
                        );
                    })}
                </div>

            </section>

            {/* SEASONAL BANNER */}
            <section className="sd-banner">
                <Img
                    src={IMAGES.banner}
                    alt="Seasonal fashion collection"
                />

                <div className="sd-banner-overlay" />

                <div className="sd-banner-content">
                    <span className="sd-label sd-label-light">
                        A WORLD OF STYLE AT SNEHA'S DENIM
                    </span>

                    <h2>
                        Your style. Your comfort. <em>Your everyday.</em>
                    </h2>

                    <p>
                        From wardrobe favourites to thoughtful home essentials,
                        discover collections that make everyday living feel special.
                    </p>

                    <Link
                        to="/shop"
                        className="sd-btn sd-btn-white"
                    >
                        <ShoppingBag size={17} />
                        SHOP NOW
                    </Link>
                </div>
            </section>

            {/* STORE EXPERIENCE */}
            <section className="sd-store" id="store">

                <div className="sd-store-text">
                    <span className="sd-label">
                        THE SNEHA'S DENIM EXPERIENCE
                    </span>

                    <h2>
                        Come in, explore and <em>feel the difference.</em>
                    </h2>

                    <p>
                        Discover the collections in person and enjoy a
                        welcoming store experience. There is something
                        for every member of the family.
                    </p>

                    <ol className="sd-visit-list">
                        {visitPoints.map((point, index) => (
                            <li key={point}>
                                <span>
                                    {String(index + 1).padStart(2, "0")}
                                </span>
                                {point}
                            </li>
                        ))}
                    </ol>

                    <a
                        href="/our-store"
                        className="sd-btn sd-btn-primary"
                    >
                        PLAN YOUR VISIT
                        <ArrowRight size={17} />
                    </a>
                </div>

                <div className="sd-store-media">
                    <Img
                        src={IMAGES.store}
                        alt="Fashion retail store interior"
                    />

                    <div className="sd-store-caption">
                        <span>WELCOME TO</span>
                        <strong>SNEHA'S DENIM</strong>
                    </div>
                </div>

            </section>

            {/* CUSTOMER EXPERIENCES */}
            <section className="sd-reviews">

                <SectionHeading
                    eyebrow="CUSTOMER EXPERIENCES"
                    title="A warm welcome, every visit."
                    description="We look forward to welcoming you to SNEHA'S DENIM."
                    centered
                />

                <div className="sd-review-grid">
                    {reviews.map((review, index) => (
                        <figure
                            className="sd-review"
                            key={index}
                        >
                            <div
                                className="sd-review-stars"
                                aria-label="Sample review"
                            >
                                ★★★★★
                            </div>

                            <span className="sd-quote-mark">“</span>

                            <blockquote>
                                {review.quote}
                            </blockquote>

                            <figcaption>
                                <strong>{review.name}</strong>
                                <span>{review.place}</span>
                            </figcaption>
                        </figure>
                    ))}
                </div>

                <p className="sd-demo-note">
                    SAMPLE CUSTOMER EXPERIENCES — REPLACE WITH VERIFIED
                    CUSTOMER REVIEWS BEFORE PUBLICATION.
                </p>

            </section>

            {/* CONTACT AND STORE INFORMATION */}
            <section className="sd-contact" id="contact">

                <div className="sd-contact-text">
                    <span className="sd-label">
                        WE WOULD LOVE TO SEE YOU
                    </span>

                    <h2>
                        Your next favourite find is <em>waiting.</em>
                    </h2>

                    <p>
                        Visit SNEHA'S DENIM and explore our fashion and
                        home collections. For store enquiries, feel free
                        to get in touch.
                    </p>

                    <ul className="sd-contact-list">

                        <li>
                            <span className="sd-contact-icon">
                                <MapPin size={20} />
                            </span>

                            <div>
                                <small>OUR ADDRESS</small>
                                <strong>{ADDRESS}</strong>
                            </div>
                        </li>

                        <li>
                            <span className="sd-contact-icon">
                                <Phone size={20} />
                            </span>

                            <div>
                                <small>CALL US</small>
                                <strong>{PHONE_DISPLAY}</strong>
                            </div>
                        </li>

                        <li>
                            <span className="sd-contact-icon">
                                <Clock size={20} />
                            </span>

                            <div>
                                <small>STORE HOURS</small>
                                <strong>{HOURS}</strong>
                            </div>
                        </li>

                    </ul>

                    <div className="sd-actions">
                        <a
                            href={MAPS_URL}
                            className="sd-btn sd-btn-primary"
                            target="_blank"
                            rel="noreferrer"
                        >
                            GET DIRECTIONS
                            <ArrowUpRight size={16} />
                        </a>

                        <a
                            href={WHATSAPP_URL}
                            className="sd-btn sd-btn-outline"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <MessageCircle size={16} />
                            WHATSAPP
                        </a>
                    </div>
                </div>

                <div className="sd-map">
                    <div className="sd-map-photo">
                        <Img
                            src={IMAGES.store}
                            alt="SNEHA'S DENIM store visit"
                        />

                        <div className="sd-map-card">
                            <div className="sd-map-pin">
                                <MapPin size={22} />
                            </div>

                            <span>FIND US IN ELURU</span>
                            <h3>Visit SNEHA'S DENIM</h3>
                            <p>{ADDRESS}</p>

                            <a
                                href={MAPS_URL}
                                target="_blank"
                                rel="noreferrer"
                                className="sd-text-link"
                            >
                                OPEN GOOGLE MAPS
                                <ArrowUpRight size={15} />
                            </a>
                        </div>
                    </div>
                </div>

            </section>

        </main>
    );
}

export default DenimHome;