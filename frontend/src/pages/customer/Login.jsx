import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, Lock, Mail, ShoppingBag } from 'lucide-react';
import { login } from '../../features/auth/authSlice';

/* ==========================================================
   Styles live in this file. Replace the colour tokens at the
   top (.login-page) with the hex values from your Home page.
   ========================================================== */
const styles = `
.login-page {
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
.login-page *, .login-page *::before, .login-page *::after { box-sizing: border-box; }

.login-brand { display: inline-flex; align-items: center; gap: 12px; font-size: 1.45rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1; }
.login-brand small { display: block; margin-top: 4px; font-size: 0.6rem; font-weight: 600; letter-spacing: 0.32em; }
.login-brand-icon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; background: var(--lg-accent); color: #fff; }
.login-brand-accent { color: var(--lg-accent); }
.login-brand-light { color: #fff; }
.login-brand-dark { display: none; color: var(--lg-ink); margin-bottom: 28px; }

.login-visual { position: relative; overflow: hidden; min-height: 100vh; }
.login-visual img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.login-visual-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(28,25,23,0.55) 0%, rgba(28,25,23,0.1) 40%, rgba(28,25,23,0.8) 100%); }
.login-visual-content { position: relative; z-index: 1; height: 100%; min-height: 100vh; padding: 44px 52px; display: flex; flex-direction: column; justify-content: space-between; gap: 32px; }
.login-visual-copy h2 { margin: 0 0 12px; max-width: 14ch; font-size: clamp(2rem, 3.2vw, 3rem); line-height: 1.08; letter-spacing: -0.03em; color: #fff; }
.login-visual-copy p { margin: 0; color: rgba(255,255,255,0.82); font-size: 1.05rem; }
.login-floating-card { align-self: flex-start; display: flex; align-items: center; gap: 14px; padding: 14px 20px 14px 14px; border-radius: 16px; background: rgba(255,255,255,0.95); box-shadow: 0 18px 40px rgba(0,0,0,0.25); }
.login-floating-card strong { display: block; font-size: 0.95rem; }
.login-floating-card p { margin: 2px 0 0; color: var(--lg-muted); font-size: 0.85rem; }
.login-floating-icon { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--lg-accent-soft); color: var(--lg-accent); }

.login-panel { display: grid; place-items: center; padding: 40px 24px; }
.login-card { width: 100%; max-width: 420px; }
.login-back { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 36px; color: var(--lg-muted); font-size: 0.9rem; font-weight: 500; text-decoration: none; transition: color 0.2s; }
.login-back:hover { color: var(--lg-ink); }
.login-card h1 { margin: 0 0 8px; font-size: clamp(2rem, 4vw, 2.6rem); line-height: 1.1; letter-spacing: -0.03em; }
.login-subtitle { margin: 0 0 28px; color: var(--lg-muted); font-size: 1rem; }

.login-error { margin-bottom: 20px; padding: 12px 14px; border: 1px solid #fecdca; border-left: 4px solid var(--lg-danger); border-radius: 10px; background: var(--lg-danger-soft); color: var(--lg-danger); font-size: 0.92rem; font-weight: 500; }

.login-form { display: flex; flex-direction: column; gap: 20px; }
.login-field label { display: block; margin-bottom: 8px; font-size: 0.9rem; font-weight: 600; }
.login-input { display: flex; align-items: center; gap: 10px; height: 54px; padding: 0 14px; border: 1.5px solid var(--lg-line); border-radius: 14px; background: var(--lg-surface); color: var(--lg-muted); transition: border-color 0.2s, box-shadow 0.2s; }
.login-input:focus-within { border-color: var(--lg-accent); box-shadow: 0 0 0 4px var(--lg-accent-soft); color: var(--lg-accent); }
.login-input input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--lg-ink); font: inherit; font-size: 1rem; }
.login-input input::placeholder { color: #a8a29a; }
.login-toggle { display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 8px; background: transparent; color: var(--lg-muted); cursor: pointer; }
.login-toggle:hover { background: var(--lg-accent-soft); color: var(--lg-accent); }
.login-toggle:focus-visible, .login-submit:focus-visible, .login-back:focus-visible, .login-switch a:focus-visible { outline: 3px solid var(--lg-accent); outline-offset: 2px; }

.login-submit { display: inline-flex; align-items: center; justify-content: center; gap: 10px; height: 56px; margin-top: 6px; border: 0; border-radius: 14px; background: var(--lg-accent); color: #fff; font: inherit; font-size: 1rem; font-weight: 700; cursor: pointer; box-shadow: 0 10px 24px -10px var(--lg-accent); transition: background 0.2s, transform 0.15s; }
.login-submit:hover:not(:disabled) { background: var(--lg-accent-dark); }
.login-submit:active:not(:disabled) { transform: translateY(1px); }
.login-submit:disabled { opacity: 0.7; cursor: not-allowed; }

.login-switch { margin: 28px 0 0; padding-top: 24px; border-top: 1px solid var(--lg-line); color: var(--lg-muted); font-size: 0.95rem; text-align: center; }
.login-switch a { color: var(--lg-accent); font-weight: 700; text-decoration: none; }
.login-switch a:hover { text-decoration: underline; }

@media (max-width: 900px) {
    .login-page { grid-template-columns: 1fr; }
    .login-visual { display: none; }
    .login-brand-dark { display: inline-flex; }
    .login-panel { align-items: start; padding-top: 32px; }
}
@media (prefers-reduced-motion: reduce) {
    .login-page * { transition: none !important; }
}
`;

function Login() {
    const dispatch = useDispatch();
    const navigate = useNavigate();

    const { isLoading, isError, message } = useSelector((state) => state.auth);

    const [formData, setFormData] = useState({ email: '', password: '' });
    const [showPassword, setShowPassword] = useState(false);

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            await dispatch(login(formData)).unwrap();
            navigate('/');
        } catch (error) {
            console.error('Login failed:', error);
        }
    };

    return (
        <div className="login-page">
            <style>{styles}</style>

            <aside className="login-visual" aria-hidden="true">
                <img
                    src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1200&q=90"
                    alt=""
                />
                <div className="login-visual-overlay" />

                <div className="login-visual-content">
                    <div className="login-brand login-brand-light">
                        <span className="login-brand-icon">
                            <ShoppingBag size={23} strokeWidth={2.2} />
                        </span>
                        <span>
                            MADY<span className="login-brand-accent">.</span>
                            <small>BASKET</small>
                        </span>
                    </div>

                    <div className="login-visual-copy">
                        <h2>
                            Good finds,
                            <br />
                            waiting in your basket.
                        </h2>
                        <p>Pick up right where you left off.</p>
                    </div>

                    <div className="login-floating-card">
                        <span className="login-floating-icon">
                            <Leaf size={19} />
                        </span>
                        <div>
                            <strong>Good finds.</strong>
                            <p>Great everyday value.</p>
                        </div>
                    </div>
                </div>
            </aside>

            <main className="login-panel">
                <div className="login-card">
                    <Link to="/" className="login-back">
                        <ArrowLeft size={16} /> Back to shop
                    </Link>

                    <div className="login-brand login-brand-dark">
                        <span className="login-brand-icon">
                            <ShoppingBag size={23} strokeWidth={2.2} />
                        </span>
                        <span>
                            MADY<span className="login-brand-accent">.</span>
                            <small>BASKET</small>
                        </span>
                    </div>

                    <h1>Welcome back</h1>
                    <p className="login-subtitle">Log in to your MADY Basket account.</p>

                    {isError && (
                        <div className="login-error" role="alert">
                            {message || 'We could not log you in. Check your email and password.'}
                        </div>
                    )}

                    <form onSubmit={handleSubmit} className="login-form">
                        <div className="login-field">
                            <label htmlFor="email">Email address</label>
                            <div className="login-input">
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

                        <div className="login-field">
                            <label htmlFor="password">Password</label>
                            <div className="login-input">
                                <Lock size={18} />
                                <input
                                    id="password"
                                    type={showPassword ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    value={formData.password}
                                    onChange={handleChange}
                                    required
                                />
                                <button
                                    type="button"
                                    className="login-toggle"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                                >
                                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="login-submit" disabled={isLoading}>
                            {isLoading ? (
                                'Logging in...'
                            ) : (
                                <>
                                    Log in <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="login-switch">
                        New to MADY Basket? <Link to="/register">Create an account</Link>
                    </p>
                </div>
            </main>
        </div>
    );
}

export default Login;