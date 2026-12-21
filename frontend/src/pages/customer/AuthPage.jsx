import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Eye, EyeOff, Leaf, Lock, Mail, Phone, ShoppingBag, UserRound } from 'lucide-react';
import { login, register } from '../../features/auth/authSlice';

/* ==========================================================
   AuthPage = Register + Login in ONE page.
   - Image panel slides left <-> right like a book page.
   - Register shows first (image on the left, form on the right).
   - Click "Log in"  -> image slides to the right, login form appears on the left.
   - Click "Create an account" -> image slides back to the left.
   Route both paths to this component:
     <Route path="/register" element={<AuthPage />} />
     <Route path="/login" element={<AuthPage />} />
   ========================================================== */
const styles = `
.auth-page {
    --lg-ink: #0f1c2e;
    --lg-muted: #5b6b82;
    --lg-bg: #f2f5f9;
    --lg-surface: #ffffff;
    --lg-line: #d6dfeb;
    --lg-accent: #2f5d8f;
    --lg-accent-dark: #234a73;
    --lg-accent-soft: #e3ecf7;
    --lg-danger: #b42318;
    --lg-danger-soft: #fef3f2;
    --auth-ease: cubic-bezier(0.77, 0, 0.18, 1);
    --auth-time: 0.9s;

    position: relative;
    height: 100vh;
    min-height: 640px;
    overflow: hidden;
    background: var(--lg-bg);
    color: var(--lg-ink);
    font-family: inherit;
}
.auth-page *, .auth-page *::before, .auth-page *::after { box-sizing: border-box; }

/* ---------- form panes (each takes half the screen) ---------- */
.auth-pane {
    position: absolute;
    top: 0;
    width: 50%;
    height: 100%;
    overflow-y: auto;
    display: grid;
    place-items: center;
    padding: 32px 24px;
    transition: opacity 0.5s ease, transform var(--auth-time) var(--auth-ease), visibility 0s linear 0.9s;
}
.auth-pane--register { left: 50%; }
.auth-pane--login { left: 0; }

/* register mode: register visible, login hidden */
.auth-page[data-mode="register"] .auth-pane--register { opacity: 1; visibility: visible; transform: translateX(0); transition-delay: 0.35s, 0s, 0s; }
.auth-page[data-mode="register"] .auth-pane--login { opacity: 0; visibility: hidden; transform: translateX(-60px); pointer-events: none; }
/* login mode: login visible, register hidden */
.auth-page[data-mode="login"] .auth-pane--login { opacity: 1; visibility: visible; transform: translateX(0); transition-delay: 0.35s, 0s, 0s; }
.auth-page[data-mode="login"] .auth-pane--register { opacity: 0; visibility: hidden; transform: translateX(60px); pointer-events: none; }

.auth-card { width: 100%; max-width: 440px; }
.auth-back { display: inline-flex; align-items: center; gap: 6px; margin-bottom: 24px; color: var(--lg-muted); font-size: 0.9rem; font-weight: 500; text-decoration: none; transition: color 0.2s; }
.auth-back:hover { color: var(--lg-ink); }
.auth-card h1 { margin: 0 0 8px; font-size: clamp(1.9rem, 3.4vw, 2.5rem); line-height: 1.1; letter-spacing: -0.03em; }
.auth-subtitle { margin: 0 0 24px; color: var(--lg-muted); font-size: 1rem; }

.auth-error { margin-bottom: 18px; padding: 12px 14px; border: 1px solid #fecdca; border-left: 4px solid var(--lg-danger); border-radius: 10px; background: var(--lg-danger-soft); color: var(--lg-danger); font-size: 0.92rem; font-weight: 500; }

.auth-form { display: flex; flex-direction: column; gap: 16px; }
.auth-row { display: grid; grid-template-columns: 1fr 1fr; gap: 14px; }
.auth-field label { display: block; margin-bottom: 7px; font-size: 0.9rem; font-weight: 600; }
.auth-optional { color: var(--lg-muted); font-weight: 400; }
.auth-hint { margin: 6px 0 0; color: var(--lg-muted); font-size: 0.82rem; }
.auth-input { display: flex; align-items: center; gap: 10px; height: 52px; padding: 0 14px; border: 1.5px solid var(--lg-line); border-radius: 14px; background: var(--lg-surface); color: var(--lg-muted); transition: border-color 0.2s, box-shadow 0.2s; }
.auth-input:focus-within { border-color: var(--lg-accent); box-shadow: 0 0 0 4px var(--lg-accent-soft); color: var(--lg-accent); }
.auth-input input { flex: 1; min-width: 0; height: 100%; border: 0; outline: 0; background: transparent; color: var(--lg-ink); font: inherit; font-size: 1rem; }
.auth-input input::placeholder { color: #9aa8bb; }
.auth-toggle { display: grid; place-items: center; width: 34px; height: 34px; border: 0; border-radius: 8px; background: transparent; color: var(--lg-muted); cursor: pointer; }
.auth-toggle:hover { background: var(--lg-accent-soft); color: var(--lg-accent); }
.auth-toggle:focus-visible, .auth-submit:focus-visible, .auth-back:focus-visible, .auth-switch-btn:focus-visible { outline: 3px solid var(--lg-accent); outline-offset: 2px; }

.auth-submit { display: inline-flex; align-items: center; justify-content: center; gap: 10px; height: 54px; margin-top: 4px; border: 0; border-radius: 14px; background: var(--lg-accent); color: #fff; font: inherit; font-size: 1rem; font-weight: 700; cursor: pointer; box-shadow: 0 10px 24px -10px var(--lg-accent); transition: background 0.2s, transform 0.15s; }
.auth-submit:hover:not(:disabled) { background: var(--lg-accent-dark); }
.auth-submit:active:not(:disabled) { transform: translateY(1px); }
.auth-submit:disabled { opacity: 0.7; cursor: not-allowed; }

.auth-switch { margin: 24px 0 0; padding-top: 20px; border-top: 1px solid var(--lg-line); color: var(--lg-muted); font-size: 0.95rem; text-align: center; }
.auth-switch-btn { padding: 0; border: 0; background: none; color: var(--lg-accent); font: inherit; font-weight: 700; cursor: pointer; }
.auth-switch-btn:hover { text-decoration: underline; }

/* ---------- sliding image panel ---------- */
.auth-visual {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 5;
    width: 50%;
    height: 100%;
    overflow: hidden;
    transition: transform var(--auth-time) var(--auth-ease);
    box-shadow: 0 0 60px rgba(0,0,0,0.25);
}
.auth-page[data-mode="login"] .auth-visual { transform: translateX(100%); }
.auth-visual::after { content: ""; position: absolute; inset: 14px; z-index: 2; border: 2px dashed rgba(255,255,255,0.35); border-radius: 18px; pointer-events: none; }
.auth-visual img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
.auth-visual-overlay { position: absolute; inset: 0; background: linear-gradient(180deg, rgba(15,34,64,0.62) 0%, rgba(30,64,108,0.18) 40%, rgba(12,26,48,0.86) 100%); }
.auth-visual-content { position: relative; z-index: 1; height: 100%; padding: 40px 48px; display: flex; flex-direction: column; justify-content: space-between; gap: 28px; }

.auth-brand { display: inline-flex; align-items: center; gap: 12px; font-size: 1.45rem; font-weight: 800; letter-spacing: -0.02em; line-height: 1; }
.auth-brand small { display: block; margin-top: 4px; font-size: 0.6rem; font-weight: 600; letter-spacing: 0.32em; }
.auth-brand-icon { display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; background: var(--lg-accent); color: #fff; }
.auth-brand-accent { color: var(--lg-accent); }
.auth-brand-light { color: #fff; }

.auth-visual-copy { animation: authCopyIn 0.8s ease 0.3s both; }
.auth-visual-copy h2 { margin: 0 0 12px; max-width: 14ch; font-size: clamp(2rem, 3.2vw, 3rem); line-height: 1.08; letter-spacing: -0.03em; color: #fff; }
.auth-visual-copy p { margin: 0; color: rgba(255,255,255,0.82); font-size: 1.05rem; }
@keyframes authCopyIn { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }

.auth-floating-card { align-self: flex-start; display: flex; align-items: center; gap: 14px; padding: 14px 20px 14px 14px; border-radius: 16px; background: rgba(255,255,255,0.95); box-shadow: 0 18px 40px rgba(0,0,0,0.25); }
.auth-floating-card strong { display: block; font-size: 0.95rem; }
.auth-floating-card p { margin: 2px 0 0; color: var(--lg-muted); font-size: 0.85rem; }
.auth-floating-icon { display: grid; place-items: center; width: 40px; height: 40px; border-radius: 50%; background: var(--lg-accent-soft); color: var(--lg-accent); }

/* ---------- mobile tabs (hidden on desktop) ---------- */
.auth-tabs { display: none; }

/* ---------- MOBILE / TABLET (<= 900px) ----------
   Top: denim hero banner (brand + headline)
   Then: Register | Log in switch that overlaps the banner
   Then: the active form inside a rounded white card          */
@media (max-width: 900px) {
    .auth-page {
        display: flex;
        flex-direction: column;
        height: auto;
        min-height: 100vh;
        min-height: 100dvh;
        overflow: visible;
        overflow-x: hidden;
    }

    /* hero banner */
    .auth-visual {
        order: 0;
        position: relative;
        width: 100%;
        height: auto;
        flex-shrink: 0;
        border-radius: 0 0 32px 32px;
        box-shadow: none;
        transform: none !important;
    }
    .auth-visual::after { inset: 10px; border-radius: 24px; }
    .auth-visual-content { min-height: 250px; padding: 24px 26px 58px; gap: 18px; }
    .auth-brand { font-size: 1.2rem; gap: 10px; }
    .auth-brand-icon { width: 38px; height: 38px; border-radius: 10px; }
    .auth-visual-copy h2 { max-width: none; margin-bottom: 6px; font-size: 1.65rem; }
    .auth-visual-copy p { font-size: 0.95rem; }
    .auth-floating-card { display: none; }

    /* Register | Log in switch */
    .auth-tabs {
        order: 1;
        position: relative;
        z-index: 6;
        display: grid;
        grid-template-columns: 1fr 1fr;
        width: calc(100% - 32px);
        max-width: 520px;
        margin: -26px auto 0;
        padding: 4px;
        border: 1px solid var(--lg-line);
        border-radius: 16px;
        background: var(--lg-surface);
        box-shadow: 0 14px 30px -16px rgba(15, 34, 64, 0.45);
    }
    .auth-tab {
        position: relative;
        z-index: 1;
        height: 44px;
        border: 0;
        border-radius: 12px;
        background: transparent;
        color: var(--lg-muted);
        font: inherit;
        font-size: 0.95rem;
        font-weight: 700;
        cursor: pointer;
        transition: color 0.3s;
    }
    .auth-tab[aria-selected="true"] { color: #fff; }
    .auth-tab:focus-visible { outline: 3px solid var(--lg-accent); outline-offset: 2px; }
    .auth-tabs-indicator {
        position: absolute;
        top: 4px;
        bottom: 4px;
        left: 4px;
        z-index: 0;
        width: calc(50% - 4px);
        border-radius: 12px;
        background: var(--lg-accent);
        transition: transform 0.45s var(--auth-ease);
    }
    .auth-page[data-mode="login"] .auth-tabs-indicator { transform: translateX(100%); }

    /* form area: only the active form is shown, it slides in */
    .auth-pane {
        order: 2;
        position: relative;
        left: 0 !important;
        display: block;
        width: 100%;
        height: auto;
        overflow: visible;
        padding: 18px 16px calc(28px + env(safe-area-inset-bottom, 0px));
        transition: none;
    }
    .auth-page[data-mode="register"] .auth-pane--login,
    .auth-page[data-mode="login"] .auth-pane--register { display: none; }
    .auth-page[data-mode="register"] .auth-pane--register { animation: authPaneFromRight 0.5s var(--auth-ease) both; }
    .auth-page[data-mode="login"] .auth-pane--login { animation: authPaneFromLeft 0.5s var(--auth-ease) both; }

    .auth-card {
        max-width: 520px;
        margin: 0 auto;
        padding: 24px 20px;
        border: 1px solid var(--lg-line);
        border-radius: 24px;
        background: var(--lg-surface);
        box-shadow: 0 20px 44px -30px rgba(15, 34, 64, 0.45);
    }
    .auth-back { margin-bottom: 16px; }
    .auth-card h1 { font-size: 1.7rem; }
    .auth-subtitle { margin-bottom: 20px; font-size: 0.95rem; }
    .auth-input { height: 50px; background: var(--lg-bg); }
    .auth-input:focus-within { background: var(--lg-surface); }
    .auth-submit { height: 52px; }
}
@keyframes authPaneFromRight { from { opacity: 0; transform: translateX(28px); } to { opacity: 1; transform: none; } }
@keyframes authPaneFromLeft  { from { opacity: 0; transform: translateX(-28px); } to { opacity: 1; transform: none; } }

@media (max-width: 480px) {
    .auth-row { grid-template-columns: 1fr; }
    .auth-visual-content { min-height: 230px; padding: 20px 20px 56px; }
    .auth-visual-copy h2 { font-size: 1.45rem; }
    .auth-card { padding: 22px 16px; border-radius: 22px; }
}
@media (prefers-reduced-motion: reduce) {
    .auth-page *, .auth-page { --auth-time: 0.01s; transition-duration: 0.01s !important; animation: none !important; }
}
`;

const Brand = ({ variant }) => (
    <div className={`auth-brand auth-brand-${variant}`}>
        <span className="auth-brand-icon">
            <ShoppingBag size={23} strokeWidth={2.2} />
        </span>
        <span>
            Sneha<span className="auth-brand-accent">.</span>
            <small>BASKET</small>
        </span>
    </div>
);

function AuthPage() {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();

    const { isLoading, isError, message } = useSelector((state) => state.auth);

    // Register first by default; open on login if the URL is /login
    const [mode, setMode] = useState(location.pathname.includes('login') ? 'login' : 'register');

    const [loginData, setLoginData] = useState({ email: '', password: '' });
    const [registerData, setRegisterData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        password: '',
        phone: '',
    });
    const [showLoginPw, setShowLoginPw] = useState(false);
    const [showRegisterPw, setShowRegisterPw] = useState(false);

    const switchMode = (next) => {
        setMode(next);
        // keep the URL in sync without remounting the page (so the animation plays)
        window.history.replaceState(null, '', `/${next}`);
    };

    const handleLogin = async (e) => {
        e.preventDefault();
        try {
            await dispatch(login(loginData)).unwrap();
            navigate('/shop');
        } catch (error) {
            console.error('Login failed:', error);
        }
    };

    const handleRegister = async (e) => {
        e.preventDefault();
        try {
            await dispatch(register(registerData)).unwrap();
            navigate('/shop');
        } catch (error) {
            console.error('Registration failed:', error);
        }
    };

    const isLogin = mode === 'login';

    return (
        <div className="auth-page" data-mode={mode}>
            <style>{styles}</style>

            {/* ============ MOBILE TABS (hidden on desktop) ============ */}
            <div className="auth-tabs" role="tablist" aria-label="Account">
                <button type="button" role="tab" className="auth-tab" aria-selected={!isLogin} onClick={() => switchMode('register')}>
                    Register
                </button>
                <button type="button" role="tab" className="auth-tab" aria-selected={isLogin} onClick={() => switchMode('login')}>
                    Log in
                </button>
                <span className="auth-tabs-indicator" aria-hidden="true" />
            </div>

            {/* ================= REGISTER (right side by default) ================= */}
            <section className="auth-pane auth-pane--register" aria-hidden={isLogin}>
                <div className="auth-card">
                    <Link to="/" className="auth-back" tabIndex={isLogin ? -1 : 0}>
                        <ArrowLeft size={16} /> Back to shop
                    </Link>

                    <h1>Create your account</h1>
                    <p className="auth-subtitle">Join Sneha Denim and start shopping.</p>

                    {isError && !isLogin && (
                        <div className="auth-error" role="alert">
                            {message || 'We could not create your account. Check your details and try again.'}
                        </div>
                    )}

                    <form onSubmit={handleRegister} className="auth-form">
                        <div className="auth-row">
                            <div className="auth-field">
                                <label htmlFor="reg-firstName">First name</label>
                                <div className="auth-input">
                                    <UserRound size={18} />
                                    <input
                                        id="reg-firstName"
                                        type="text"
                                        name="firstName"
                                        placeholder="First name"
                                        autoComplete="given-name"
                                        value={registerData.firstName}
                                        onChange={(e) => setRegisterData({ ...registerData, firstName: e.target.value })}
                                        tabIndex={isLogin ? -1 : 0}
                                        required
                                    />
                                </div>
                            </div>
                            <div className="auth-field">
                                <label htmlFor="reg-lastName">Last name</label>
                                <div className="auth-input">
                                    <UserRound size={18} />
                                    <input
                                        id="reg-lastName"
                                        type="text"
                                        name="lastName"
                                        placeholder="Last name"
                                        autoComplete="family-name"
                                        value={registerData.lastName}
                                        onChange={(e) => setRegisterData({ ...registerData, lastName: e.target.value })}
                                        tabIndex={isLogin ? -1 : 0}
                                        required
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="reg-email">Email address</label>
                            <div className="auth-input">
                                <Mail size={18} />
                                <input
                                    id="reg-email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    value={registerData.email}
                                    onChange={(e) => setRegisterData({ ...registerData, email: e.target.value })}
                                    tabIndex={isLogin ? -1 : 0}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="reg-phone">
                                Phone number <span className="auth-optional">(optional)</span>
                            </label>
                            <div className="auth-input">
                                <Phone size={18} />
                                <input
                                    id="reg-phone"
                                    type="tel"
                                    name="phone"
                                    placeholder="10-digit phone number"
                                    autoComplete="tel"
                                    pattern="[0-9]{10}"
                                    maxLength="10"
                                    value={registerData.phone}
                                    onChange={(e) => setRegisterData({ ...registerData, phone: e.target.value })}
                                    tabIndex={isLogin ? -1 : 0}
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="reg-password">Password</label>
                            <div className="auth-input">
                                <Lock size={18} />
                                <input
                                    id="reg-password"
                                    type={showRegisterPw ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Create a password"
                                    autoComplete="new-password"
                                    minLength="8"
                                    maxLength="72"
                                    value={registerData.password}
                                    onChange={(e) => setRegisterData({ ...registerData, password: e.target.value })}
                                    tabIndex={isLogin ? -1 : 0}
                                    required
                                />
                                <button
                                    type="button"
                                    className="auth-toggle"
                                    onClick={() => setShowRegisterPw((v) => !v)}
                                    aria-label={showRegisterPw ? 'Hide password' : 'Show password'}
                                    tabIndex={isLogin ? -1 : 0}
                                >
                                    {showRegisterPw ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                            <p className="auth-hint">Use at least 8 characters.</p>
                        </div>

                        <button type="submit" className="auth-submit" disabled={isLoading} tabIndex={isLogin ? -1 : 0}>
                            {isLoading && !isLogin ? (
                                'Creating account...'
                            ) : (
                                <>
                                    Create account <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="auth-switch">
                        Already have an account?{' '}
                        <button type="button" className="auth-switch-btn" onClick={() => switchMode('login')} tabIndex={isLogin ? -1 : 0}>
                            Log in
                        </button>
                    </p>
                </div>
            </section>

            {/* ================= LOGIN (left side) ================= */}
            <section className="auth-pane auth-pane--login" aria-hidden={!isLogin}>
                <div className="auth-card">
                    <Link to="/" className="auth-back" tabIndex={isLogin ? 0 : -1}>
                        <ArrowLeft size={16} /> Back to shop
                    </Link>

                    <h1>Welcome back</h1>
                    <p className="auth-subtitle">Log in to your Sneha Denim account.</p>

                    {isError && isLogin && (
                        <div className="auth-error" role="alert">
                            {message || 'We could not log you in. Check your email and password.'}
                        </div>
                    )}

                    <form onSubmit={handleLogin} className="auth-form">
                        <div className="auth-field">
                            <label htmlFor="login-email">Email address</label>
                            <div className="auth-input">
                                <Mail size={18} />
                                <input
                                    id="login-email"
                                    type="email"
                                    name="email"
                                    placeholder="you@example.com"
                                    autoComplete="email"
                                    value={loginData.email}
                                    onChange={(e) => setLoginData({ ...loginData, email: e.target.value })}
                                    tabIndex={isLogin ? 0 : -1}
                                    required
                                />
                            </div>
                        </div>

                        <div className="auth-field">
                            <label htmlFor="login-password">Password</label>
                            <div className="auth-input">
                                <Lock size={18} />
                                <input
                                    id="login-password"
                                    type={showLoginPw ? 'text' : 'password'}
                                    name="password"
                                    placeholder="Enter your password"
                                    autoComplete="current-password"
                                    value={loginData.password}
                                    onChange={(e) => setLoginData({ ...loginData, password: e.target.value })}
                                    tabIndex={isLogin ? 0 : -1}
                                    required
                                />
                                <button
                                    type="button"
                                    className="auth-toggle"
                                    onClick={() => setShowLoginPw((v) => !v)}
                                    aria-label={showLoginPw ? 'Hide password' : 'Show password'}
                                    tabIndex={isLogin ? 0 : -1}
                                >
                                    {showLoginPw ? <EyeOff size={18} /> : <Eye size={18} />}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="auth-submit" disabled={isLoading} tabIndex={isLogin ? 0 : -1}>
                            {isLoading && isLogin ? (
                                'Logging in...'
                            ) : (
                                <>
                                    Log in <ArrowRight size={18} />
                                </>
                            )}
                        </button>
                    </form>

                    <p className="auth-switch">
                        New to Sneha Denim?{' '}
                        <button type="button" className="auth-switch-btn" onClick={() => switchMode('register')} tabIndex={isLogin ? 0 : -1}>
                            Create an account
                        </button>
                    </p>
                </div>
            </section>

            {/* ================= SLIDING IMAGE PANEL ================= */}
            <aside className="auth-visual" aria-hidden="true">
                <img src="https://images.unsplash.com/photo-1607082349566-187342175e2f?w=1200&q=90" alt="" />
                <div className="auth-visual-overlay" />

                <div className="auth-visual-content">
                    <Brand variant="light" />

                    <div className="auth-visual-copy" key={mode}>
                        {isLogin ? (
                            <>
                                <h2>
                                    Good finds,
                                    <br />
                                    waiting in your basket.
                                </h2>
                                <p>Pick up right where you left off.</p>
                            </>
                        ) : (
                            <>
                                <h2>
                                    Your everyday
                                    <br />
                                    favourites start here.
                                </h2>
                                <p>Create an account to save products and check out faster.</p>
                            </>
                        )}
                    </div>

                    <div className="auth-floating-card">
                        <span className="auth-floating-icon">
                            <Leaf size={19} />
                        </span>
                        <div>
                            <strong>Good finds.</strong>
                            <p>Great everyday value.</p>
                        </div>
                    </div>
                </div>
            </aside>
        </div>
    );
}

export default AuthPage;