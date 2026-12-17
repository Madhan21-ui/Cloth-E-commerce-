
import { Link } from "react-router-dom";
import {
    MapPin,
    Phone,
    Clock,
    MessageCircle,
    ArrowUpRight,
} from "lucide-react";
import "./Footer.css";
import logo from "../assets/images/logo-4.png";
const STORE_ADDRESS =
    "Beside Hotel Hai, Agraharam, Eluru-1, Andhra Pradesh, India";

const PHONE_NUMBER = ""; // Add actual phone number
const WHATSAPP_NUMBER = "919000000000"; // Replace with actual number

const MAP_URL =
    "https://www.google.com/maps/search/?api=1&query=" +
    encodeURIComponent(STORE_ADDRESS);

const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

const Footer = () => {
    return (
        <footer className="sd-footer">

            <div className="sd-footer-grid">

                {/* BRAND */}
                <div className="sd-footer-brand">
                    <Link to="/denim" className="sd-footer-logo">
                        <img src={logo} alt="Sneha's Denim" />
                    </Link>

                    <p>
                        Sneha's Denim brings together fashion and everyday
                        essentials for the entire family. Discover our
                        collections and visit our store in Eluru.
                    </p>

                    <a
                        href={WHATSAPP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sd-footer-whatsapp"
                    >
                        <MessageCircle size={17} />
                        CONNECT WITH US
                    </a>
                </div>

                {/* QUICK LINKS */}
                <div className="sd-footer-col">
                    <h4>QUICK LINKS</h4>

                    <Link to="/denim">Home</Link>
                    <Link to="/about-us">About Us</Link>
                    <Link to="/our-store">Our Store</Link>
                    <Link to="/contact-us">Contact Us</Link>
                </div>

                {/* COLLECTIONS */}
                <div className="sd-footer-col">
                    <h4>OUR COLLECTIONS</h4>

                    <a href="/denim#collections">Men's Wear</a>
                    <a href="/denim#collections">Women's Wear</a>
                    <a href="/denim#collections">Kids' Wear</a>
                    <a href="/denim#collections">Home Essentials</a>
                </div>

                {/* STORE DETAILS */}
                <div className="sd-footer-col sd-footer-visit">
                    <h4>VISIT OUR STORE</h4>

                    <p>
                        <MapPin size={17} />
                        <span>{STORE_ADDRESS}</span>
                    </p>

                    <p>
                        <Phone size={17} />
                        <span>
                            {PHONE_NUMBER ? (
                                <a href={`tel:${PHONE_NUMBER}`}>
                                    {PHONE_NUMBER}
                                </a>
                            ) : (
                                "Contact number coming soon"
                            )}
                        </span>
                    </p>

                    <p>
                        <Clock size={17} />
                        <span>Monday – Sunday<br />10:00 AM – 9:00 PM</span>
                    </p>

                    <a
                        href={MAP_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sd-footer-directions"
                    >
                        GET DIRECTIONS <ArrowUpRight size={15} />
                    </a>
                </div>

            </div>

            <div className="sd-footer-bottom">
                <span>
                    © {new Date().getFullYear()} Sneha's Denim. All rights reserved.
                </span>

                <span>
                    Fashion & Lifestyle · Eluru, Andhra Pradesh
                </span>
            </div>

        </footer>
    );
};

export default Footer;
