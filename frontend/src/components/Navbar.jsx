
import { useEffect, useState } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { Menu, X, ShoppingBag, ArrowUpRight } from "lucide-react";

import "./Navbar.css";
import logo from "../assets/images/logo-4.png";

const WHATSAPP_NUMBER = "919000000000";
const WHATSAPP_MESSAGE =
    "Hi Sneha's Denim, I'd like to know more about your collection.";

const navLinks = [
    { label: "Home", href: "/denim" },
    { label: "About Us", href: "/about-us" },
    { label: "Our Store", href: "/our-store" },
    { label: "Contact Us", href: "/contact-us" },
];

const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    WHATSAPP_MESSAGE
)}`;

const WhatsAppIcon = ({ size = 20 }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        width={size}
        height={size}
        fill="currentColor"
        aria-hidden="true"
        focusable="false"
    >
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z" />
    </svg>
);

const linkClass = ({ isActive }) =>
    isActive ? "is-active" : "";

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);

    const location = useLocation();

    const closeMenu = () => setMenuOpen(false);

    useEffect(() => {
        setMenuOpen(false);
    }, [location.pathname]);

    useEffect(() => {
        const onScroll = () => {
            setScrolled(window.scrollY > 12);
        };

        onScroll();

        window.addEventListener("scroll", onScroll, {
            passive: true,
        });

        return () => {
            window.removeEventListener("scroll", onScroll);
        };
    }, []);

    useEffect(() => {
        if (!menuOpen) return undefined;

        const previousOverflow = document.body.style.overflow;

        document.body.style.overflow = "hidden";

        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                setMenuOpen(false);
            }
        };

        window.addEventListener("keydown", onKeyDown);

        return () => {
            document.body.style.overflow = previousOverflow;
            window.removeEventListener("keydown", onKeyDown);
        };
    }, [menuOpen]);

    useEffect(() => {
        const mediaQuery = window.matchMedia("(min-width: 961px)");

        const onChange = (event) => {
            if (event.matches) {
                setMenuOpen(false);
            }
        };

        mediaQuery.addEventListener("change", onChange);

        return () => {
            mediaQuery.removeEventListener("change", onChange);
        };
    }, []);

    return (
        <>
            <div className="sdn-announcement">
                <p>
                    Welcome to Sneha's Denim
                    <span aria-hidden="true">✦</span>
                    Fashion for every generation
                </p>
            </div>

            <header
                className={`sdn-header ${scrolled ? "is-scrolled" : ""
                    }`}
            >
                <div className="sdn-nav">

                    <Link
                        to="/denim"
                        className="sdn-logo"
                        onClick={closeMenu}
                        aria-label="Sneha's Denim – home"
                    >
                        <img src={logo} alt="Sneha's Denim" />
                    </Link>

                    <nav
                        className="sdn-nav-links"
                        aria-label="Main navigation"
                    >
                        {navLinks.map((link) => (
                            <NavLink
                                key={link.label}
                                to={link.href}
                                end={link.href === "/denim"}
                                className={linkClass}
                            >
                                {link.label}
                            </NavLink>
                        ))}
                    </nav>

                    <div className="sdn-actions">

                        <a
                            href={whatsappUrl}
                            className="sdn-btn sdn-btn-icon sdn-btn-whatsapp"
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Chat with us on WhatsApp"
                            title="Chat on WhatsApp"
                        >
                            <WhatsAppIcon size={22} />
                        </a>

                        <Link
                            to="/shop"
                            className="sdn-btn sdn-btn-solid"
                            onClick={closeMenu}
                        >
                            <ShoppingBag
                                size={17}
                                strokeWidth={1.75}
                            />
                            <span className="sdn-btn-label">
                                Shop now
                            </span>
                        </Link>

                        <button
                            type="button"
                            className="sdn-menu-btn"
                            onClick={() =>
                                setMenuOpen((open) => !open)
                            }
                            aria-label={
                                menuOpen ? "Close menu" : "Open menu"
                            }
                            aria-expanded={menuOpen}
                            aria-controls="sdn-mobile-nav"
                        >
                            {menuOpen ? (
                                <X size={22} />
                            ) : (
                                <Menu size={22} />
                            )}
                        </button>

                    </div>
                </div>

                <div
                    className={`sdn-backdrop ${menuOpen ? "is-open" : ""
                        }`}
                    onClick={closeMenu}
                    aria-hidden="true"
                />

                <nav
                    id="sdn-mobile-nav"
                    className={`sdn-mobile-nav ${menuOpen ? "is-open" : ""
                        }`}
                    aria-label="Mobile navigation"
                    aria-hidden={!menuOpen}
                    inert={!menuOpen}
                >
                    <div className="sdn-mobile-links">

                        {navLinks.map((link) => (
                            <NavLink
                                key={link.label}
                                to={link.href}
                                end={link.href === "/denim"}
                                onClick={closeMenu}
                                className={linkClass}
                            >
                                {link.label}
                                <ArrowUpRight
                                    size={16}
                                    strokeWidth={1.5}
                                />
                            </NavLink>
                        ))}

                    </div>

                    <div className="sdn-mobile-actions">

                        <Link
                            to="/shop"
                            className="sdn-btn sdn-btn-solid sdn-btn-block"
                            onClick={closeMenu}
                        >
                            <ShoppingBag size={17} />
                            Shop now
                        </Link>

                        <a
                            href={whatsappUrl}
                            className="sdn-btn sdn-btn-whatsapp sdn-btn-block"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <WhatsAppIcon size={20} />
                            Chat on WhatsApp
                        </a>

                    </div>
                </nav>

            </header>
        </>
    );
};

export default Navbar;
