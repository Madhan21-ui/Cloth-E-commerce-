import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
    UserRound,
    Mail,
    Phone,
    ShieldCheck,
    ArrowLeft
} from 'lucide-react';

/* ==========================================================
   SNEHA DENIM theme. All styles live in this file, so no
   extra CSS is needed. Retune the colour tokens at the top
   of .mp-page if you want a different shade of denim.
   ========================================================== */
const styles = `
.mp-page {
    --mp-ink: #12294a;
    --mp-text: #0f1c2e;
    --mp-muted: #5b6b82;
    --mp-line: #d6dfeb;
    --mp-tint: #e3ecf7;
    --mp-sky: #8fb4de;
    --mp-accent: #2f5d8f;
    --mp-accent-dark: #234a73;
    --mp-bg: #f2f5f9;

    min-height: 100vh;
    min-height: 100dvh;
    padding: 24px 0 64px;
    background: var(--mp-bg);
    color: var(--mp-text);
    font-family: inherit;
}
.mp-page *, .mp-page *::before, .mp-page *::after { box-sizing: border-box; }

.mp-container {
    width: min(640px, calc(100% - 32px));
    margin-inline: auto;
}

.mp-back {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 22px;
    padding: 9px 16px;
    border: 1px solid var(--mp-line);
    border-radius: 999px;
    background: #fff;
    color: var(--mp-muted);
    font: inherit;
    font-size: 0.9rem;
    font-weight: 600;
    cursor: pointer;
    transition: color 0.2s, border-color 0.2s;
}
.mp-back:hover { color: var(--mp-ink); border-color: #b7c9de; }
.mp-back:focus-visible { outline: 3px solid var(--mp-accent); outline-offset: 2px; }

.mp-heading { margin-bottom: 20px; }
.mp-heading h1 {
    margin: 0 0 6px;
    color: var(--mp-ink);
    font-size: clamp(1.8rem, 4vw, 2.4rem);
    line-height: 1.1;
    letter-spacing: -0.03em;
}
.mp-heading p { margin: 0; color: var(--mp-muted); font-size: 1rem; }

/* ---------- profile card ---------- */
.mp-card {
    overflow: hidden;
    border: 1px solid var(--mp-line);
    border-radius: 24px;
    background: #fff;
    box-shadow: 0 22px 48px -32px rgba(15, 34, 64, 0.5);
}

/* denim banner with stitching */
.mp-banner {
    position: relative;
    height: 112px;
    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%);
}
.mp-banner::after {
    content: "";
    position: absolute;
    inset: 9px;
    border: 2px dashed rgba(255, 255, 255, 0.28);
    border-radius: 16px;
    pointer-events: none;
}

.mp-top {
    padding: 0 24px 8px;
    text-align: center;
}

.mp-avatar {
    position: relative;
    z-index: 1;
    display: grid;
    place-items: center;
    width: 88px;
    height: 88px;
    margin: -44px auto 14px;
    border: 5px solid #fff;
    border-radius: 50%;
    background: var(--mp-sky);
    color: var(--mp-ink);
    box-shadow: 0 12px 26px -14px rgba(15, 34, 64, 0.6);
}

.mp-top h2 {
    margin: 0 0 10px;
    color: var(--mp-ink);
    font-size: 1.5rem;
    letter-spacing: -0.02em;
    overflow-wrap: anywhere;
}

.mp-role {
    display: inline-block;
    padding: 5px 14px;
    border-radius: 999px;
    background: var(--mp-tint);
    color: var(--mp-accent-dark);
    font-size: 0.75rem;
    font-weight: 700;
    letter-spacing: 0.08em;
}

/* ---------- details ---------- */
.mp-details {
    margin: 18px 24px 24px;
    padding-top: 6px;
    border-top: 2px dashed var(--mp-line);
}

.mp-item {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 16px 0;
    border-bottom: 1px dashed var(--mp-line);
}
.mp-item:last-child { border-bottom: 0; }

.mp-item-icon {
    flex-shrink: 0;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 12px;
    background: var(--mp-tint);
    color: var(--mp-accent);
}

.mp-item div { min-width: 0; }
.mp-item span.mp-label {
    display: block;
    margin-bottom: 3px;
    color: var(--mp-muted);
    font-size: 0.8rem;
}
.mp-item strong {
    display: block;
    color: var(--mp-text);
    font-size: 1rem;
    font-weight: 650;
    overflow-wrap: anywhere;
}
.mp-item strong.is-empty { color: #9aa8bb; font-weight: 500; }

@media (max-width: 480px) {
    .mp-page { padding-top: 16px; }
    .mp-banner { height: 96px; }
    .mp-avatar { width: 80px; height: 80px; margin-top: -40px; }
    .mp-top { padding-inline: 16px; }
    .mp-details { margin-inline: 16px; }
    .mp-card { border-radius: 20px; }
}

@media (prefers-reduced-motion: reduce) {
    .mp-page * { transition: none !important; }
}
`;

function MyProfile() {
    const navigate = useNavigate();

    const { user } = useSelector((state) => state.auth);

    const fullName = `${user?.firstName || ''} ${user?.lastName || ''}`.trim();
    const role = user?.role || 'CUSTOMER';

    const details = [
        { icon: UserRound, label: 'Full Name', value: fullName, fallback: 'Not available' },
        { icon: Mail, label: 'Email Address', value: user?.email, fallback: 'Not available' },
        { icon: Phone, label: 'Phone Number', value: user?.phone, fallback: 'Not available' },
        { icon: ShieldCheck, label: 'Account Type', value: role, fallback: 'CUSTOMER' },
    ];

    return (
        <div className="mp-page">
            <style>{styles}</style>

            <div className="mp-container">

                <button
                    className="mp-back"
                    onClick={() => navigate('/')}
                >
                    <ArrowLeft size={18} />
                    Back to shop
                </button>

                <div className="mp-heading">
                    <h1>My Profile</h1>
                    <p>View your personal account information.</p>
                </div>

                <div className="mp-card">

                    <div className="mp-banner" aria-hidden="true" />

                    <div className="mp-top">
                        <div className="mp-avatar">
                            <UserRound size={40} />
                        </div>

                        <h2>{fullName || 'Your Name'}</h2>

                        <span className="mp-role">{role}</span>
                    </div>

                    <div className="mp-details">
                        {details.map(({ icon: Icon, label, value, fallback }) => (
                            <div className="mp-item" key={label}>
                                <span className="mp-item-icon">
                                    <Icon size={20} />
                                </span>
                                <div>
                                    <span className="mp-label">{label}</span>
                                    <strong className={value ? '' : 'is-empty'}>
                                        {value || fallback}
                                    </strong>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

            </div>
        </div>
    );
}

export default MyProfile;