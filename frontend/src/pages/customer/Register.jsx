import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, Lock, Mail, Phone, ShoppingBag, UserRound } from 'lucide-react';
import { register } from '../../features/auth/authSlice';

/* ==========================================================
   Styles live in this file. Use the same colour tokens as
   Login.jsx (and your Home page) in the .register-page block.
   ========================================================== */
const styles = `
.register-page {
    --lg-ink: #1c1917;
    --lg-muted: #6b6560;
    --lg-bg: #faf8f5;
    --lg-surface: #ffffff;
    --lg-line: #e7e2db;
    --lg-accent: #e4572e;
    --lg-accent-dark: #c9431d;
    --lg-accent-soft: #fdece6;
    --lg-danger: #b42318;
    --lg-danger-soft: #fef3f2;

    min-height: 100vh;
    display: grid;
    grid-template-columns: minmax(0, 1.05fr) minmax(0, 1fr);
    background: var(--lg-bg);
    color: var(--lg-ink);
    font-family: inherit;
}
.register-page *, .register-page *::before, .register-page *::after { box-sizing: border-box; }

.register-brand { display: inline-flex; align-items: center; gap: 12px; font-size: 1.45rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1; }
.register-brand small { display: block; margin-top: 4px; font-size: 0.6rem; font-weight: 600; letter-spacing: 0.32em; }
.register-brand-icon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; background: var(--lg-accent); color: #fff; }
.register-brand-accent { color: var(--lg-accent); }
.register-brand-light { color: #fff; }
.register-brand-dark { display: none; color: var(--lg-ink); margin-bottom: 28px; }

.register-visual { position: relative; overflow: hidden; min-height: 100vh; }
.register-visual img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.register-visual-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(28,25,23,0.55) 0%, rgba(28,25,23,0.1) 40%, rgba(28,25,23,0.8) 100%); }
.register-visual-content { position: relative; z-index: 1; height: 100%; min-height: 100vh; padding: 44px 52px; display: flex; flex-direction: column; justify-content: space-between; gap: 32px; }
.register-visual-copy h2 { margin: 0 0 12px; max-width: 14ch; font-size: clamp(2rem, 3.2vw, 3rem); line-height: 1.08; letter-spacing: -0.03em; color: #fff; }
.register-visual-copy p { margin: 0; color: rgba(255,255,255,0.82); font-size: 1.05rem; }
.register-floating-card { align-self: flex-start; display: flex; align-items: center; gap: 14px; padding: 14px 20px 14px 14px; border-radius: 16px; background: rgba(255,255,255,0.95); box-shadow: 0 18px 40px rgba(0,0,0,0.25); }
.register-floating-card strong { display: block; font-size: 0.95rem; }
.register-floating-card p { margin: 2px 0 0; color: var(--lg-muted); font-size: 0.85rem; }
.register-floating-icon { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--lg-accent-soft); color: var(--lg-accent); }

.register-panel { display: grid; place-items: center; padding: 40px 24px; }
.register-card { width: 100%; max-width: 460px; }
.register-back { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 32px; color: var(--lg-muted); font-size: 0.9rem; font-weight: 500; text-decoration: none; transition: color 0.2s; }
.register-back:hover { color: var(--lg-ink); }
.register-card h1 { margin: 0 0 8px; font-size: clamp(2rem, 4vw, 2.6rem); line-height: 1.1; letter-spacing: -0.03em; }
.register-subtitle { margin: 0 0 28px; color: var(--lg-muted); font-size: 1rem; }

.register-error { margin-bottom: 20px; padding: 12px 14px; border: 1px solid #fecdca; border-left: 4px solid var(--lg-danger); border-radius: 10px; background: var(--lg-danger-soft); color: var(--lg-danger); font-size: 0.92rem; font-weight: 500; }

.register-form { display: flex; flex-direction: column; gap: 18px; }
.register-row { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; }
.register-field label { display: block; margin-bottom: 8px; font-size: 0.9rem; font-weight: 600; }
.register-optional { color: var(--lg-muted); font-weight: 400; }
.register-hint { margin: 8px 0 0; color: var(--lg-muted); font-size: 0.82rem; }
.register-input { display: flex; align-items: center; gap: 10px; height: 54px; padding: 0 14px; border: 1.5px solid var(--lg-line); border-radius: 14px; background: var(--lg-surface); color: var(--lg-muted); transition: border-color 0.2s, box-shadow 0.2s; }
.register-input:focus-within { border-color: var(--lg-accent); box-shadow: 0 0 0 4px var(--lg-accent-soft); color: var(--lg-accent); }
.register-input input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--lg-ink); font: inherit; font-size: 1rem; }
.register-input input::placeholder { color: #a8a29a; }
.register-toggle { display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 8px; background: transparent; color: var(--lg-muted); cursor: pointer; }
.register-toggle:hover { background: var(--lg-accent-soft); color: var(--lg-accent); }
.register-toggle:focus-visible, .register-submit:focus-visible, .register-back:focus-visible, .register-switch a:focus-visible { outline: 3px solid var(--lg-accent); outline-offset: 2px; }

.register-submit { display: inline-flex; align-items: center; justify-content: center; gap: 10px; height: 56px; margin-top: 6px; border: 0; border-radius: 14px; background: var(--lg-accent); color: #fff; font: inherit; font-size: 1rem; font-weight: 700; cursor: pointer; box-shadow: 0 10px 24px -10px var(--lg-accent); transition: background 0.2s, transform 0.15s; }
.register-submit:hover:not(:disabled) { background: var(--lg-accent-dark); }
.register-submit:active:not(:disabled) { transform: translateY(1px); }
.register-submit:disabled { opacity: 0.7; cursor: not-allowed; }

.register-switch { margin: 28px 0 0; padding-top: 24px; border-top: 1px solid var(--lg-line); color: var(--lg-muted); font-size: 0.95rem; text-align: center; }
.register-switch a { color: var(--lg-accent); font-weight: 700; text-decoration: none; }
.register-switch a:hover { text-decoration: underline; }

@media (max-width: 900px) {
    .register-page { grid-template-columns: 1fr; }
    .register-visual { display: none; }
    .register-brand-dark { display: inline-flex; }
    .register-panel { align-items: start; padding-top: 32px; }
}
@media (max-width: 480px) {
    .register-row { grid-template-columns: 1fr; }
}
@media (prefers-reduced-motion: reduce) {
    .register-page * { transition: none !important; }
}
`;

function Register() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { isLoading, isError, message } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
    });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await dispatch(register(formData)).unwrap();
            navigate('/');
        } catch (error) {
            console.error('Registration failed:', error);
        }
    };

    return (
        <div className="register-page">
            <style>{styles}</style>

            <aside className="register-visual" aria-hidden="true">
                <img
                    src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1200&q=90"
                    alt=""
                />
                <div className="register-visual-overlay" />

                <div className="register-visual-content">
                    <div className="register-brand register-brand-light">
                        <span className="register-brand-icon">
                            <ShoppingBag size={23} strokeWidth={2.2} />
                        </span>
                        <span>
                            MADY<span className="register-brand-accent">.</span>
                            <small>BASKET</small>
                        </span>
                    </div>

                    <div className="register-visual-copy">
                        <h2>
                            Your everyday
                            <br />
                            favourites start here.
                        </h2>
                        <p>Create an account to save products and check out faster.</p>
                    </div>

                    <div className="register-floating-card">
                        <span className="register-floating-icon">
                            <Leaf size={19} />
                        </span>
                        <div>
                            <strong>Good finds.</strong>
                            <p>Great everyday value.</p>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="register-panel">
                <div className="register-card">
                    <Link to="/" className="register-back">
                        <ArrowLeft size={16} /> Back to shop
                    </Link>

                    <div className="register-brand register-brand-dark">
                        <span className="register-brand-icon">
                            <ShoppingBag size={23} strokeWidth={2.2} />
                        </span>
                        <span>
                            MADY<span className="register-brand-accent">.</span>
                            <small>BASKET</small>
                        </span>
                    </div>

                    <h1>Create your account</h1>
                    <p className="register-subtitle">Join MADY Basket and start shopping.</p>

                    {isError && (
                        <div className="register-error" role="alert">
                            {message || 'We could not create your account. Check your details and try again.'}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="register-form">
                        <div className="register-row">
                            <div className="register-field">
                                <label htmlFor="firstName">First name</label>
                                <div className="register-input">
                                    <UserRound size={18} />
                                    <input
                                        id="firstName"
                                        type="text"
                                        name="firstName"
                                        placeholder="First name"
                                        autoComplete="given-name"
                                        value={formData.firstName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="register-field">
                                <label htmlFor="lastName">Last name</label>
                                <div className="register-input">
                                    <UserRound size={18} />
                                    <input
                                        id="lastName"
                                        type="text"
                                        name="lastName"
                                        placeholder="Last name"
                                        autoComplete="family-name"
                                        value={formData.lastName}
                                        onChange={handleChange}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="register-field">
                            <label htmlFor="email">Email address</label>
                            <div className="register-input">
                                <Mail size={18} />
                                <input
                                    id="email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    value={formData.email}
                                    onChange={handleChange}
                                    required
                                />
                            </div>
                        </div>

                        <div className="register-field">
                            <label htmlFor="phone">
                                Phone number <span className="register-optional">(optional)</span>
                            </label>
                            <div className="register-input">
                                <Phone size={18} />
                                <input
                                    id="phone"
                                    type="tel"
                                    name="phone"
                                    placeholder="10-digit phone number"
                                    autoComplete="tel"
                                    pattern="[0-9]{10}"
                                    maxLength="10"
                                    value={formData.phone}
                                    onChange={handleChange}
                                />
                            </div>
                        </div>

                        <div className="register-field">
                            <label htmlFor="password">Password</label>
                            <div className="register-input">
                                <Lock size={18} />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    minLength="8"
                                    maxLength="72"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    className="register-toggle"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <p className="register-hint">Use at least 8 characters.</p>
                        </div>

                        <button type="submit" className="register-submit" disabled={isLoading}>
                            {isLoading ? (
                                'Creating account...'
                            ) : (
                                <>
                                    Create account <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="register-switch">
                        Already have an account? <Link to="/login">Log in</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}

export default Register;