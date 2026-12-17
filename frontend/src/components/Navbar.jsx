
import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { useSelector } from "react-redux";
import {
    Menu,
    X,
    MessageCircle,
    ShoppingBag,
} from "lucide-react";

import "./Navbar.css";
import logo from "../assets/images/logo-4.png";

const WHATSAPP_NUMBER = "919000000000";

const navLinks = [
    { label: "Home", href: "/denim" },
    { label: "About Us", href: "/about-us" },
    { label: "Our Store", href: "/our-store" },
    { label: "Contact Us", href: "/contact-us" },
];

const Navbar = () => {
    const [menuOpen, setMenuOpen] = useState(false);



    const whatsappUrl = `https://wa.me/${WHATSAPP_NUMBER}`;

    const closeMenu = () => setMenuOpen(false);

    return (
        <>
            <div className="sd-announcement">
                WELCOME TO SNEHA'S DENIM
                <span>✦</span>
                FASHION FOR EVERY GENERATION
            </div>

            <header className="sd-header">
                <div className="sd-nav">

                    <Link
                        to="/denim"
                        className="sd-logo"
                        onClick={closeMenu}
                    >
                        <img src={logo} alt="Sneha's Denim" />
                    </Link>

                    <nav className="sd-nav-links">
                        {navLinks.map((link) => (
                            <div className="sd-nav-item" key={link.label}>
                                <NavLink
                                    to={link.href}
                                    end={link.href === "/denim"}
                                    className={({ isActive }) =>
                                        isActive ? "is-active" : ""
                                    }
                                >
                                    {link.label}
                                </NavLink>
                            </div>
                        ))}
                    </nav>

                    <Link
                        to="/shop"
                        className="sd-header-shop"
                        onClick={closeMenu}
                    >
                        <ShoppingBag size={17} />
                        <span>SHOP NOW</span>
                    </Link>


                    <a
                        href={whatsappUrl}
                        className="sd-header-cta"
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <MessageCircle size={17} />
                        <span>WHATSAPP</span>
                    </a>

                    <button
                        className="sd-menu-btn"
                        onClick={() => setMenuOpen(!menuOpen)}
                        aria-label="Toggle navigation"
                        aria-expanded={menuOpen}
                    >
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>
                </div>

                {menuOpen && (
                    <nav className="sd-mobile-nav">
                        {navLinks.map((link) => (
                            <NavLink
                                to={link.href}
                                key={link.label}
                                end={link.href === "/denim"}
                                onClick={closeMenu}
                                className={({ isActive }) =>
                                    isActive ? "is-active" : ""
                                }
                            >
                                {link.label}
                            </NavLink>
                        ))}

                        <Link
                            to="/shop"
                            className="sd-mobile-shop"
                            onClick={closeMenu}
                        >
                            <ShoppingBag size={18} />
                            SHOP NOW
                        </Link>



                        <a
                            href={whatsappUrl}
                            className="sd-header-cta"
                            target="_blank"
                            rel="noopener noreferrer"
                        >
                            <MessageCircle size={17} />
                            <span>WHATSAPP</span>
                        </a>
                    </nav>
                )}
            </header>
        </>
    );
};

export default Navbar;
