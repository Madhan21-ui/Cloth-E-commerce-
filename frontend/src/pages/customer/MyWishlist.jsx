import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    Heart,
    ArrowLeft,
    ShoppingBag,
    Trash2,
    RefreshCw,
    Package,
} from 'lucide-react';

import {
    getWishlist,
    removeFromWishlist,
} from '../../features/wishlist/wishlistSlice';
import { addToCart } from '../../features/cart/cartSlice';

/* ---------- Styles (kept in this file) ---------- */
const STYLES = `
@import url("https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,500;12..96,700;12..96,800&family=DM+Sans:wght@400;500;700&display=swap");

.sdw {
  --indigo: #17233f;
  --indigo-2: #22345c;
  --wash: #dfe8f3;
  --chalk: #f5f7fa;
  --copper: #b9672f;
  --copper-dark: #9c5222;
  --thread: #e8b04a;
  --text: #1b2333;
  --muted: #5d6676;
  --line: #dde3ec;
  --ok: #1f7a4d;
  --bad: #b3261e;
  --display: "Bricolage Grotesque", "Segoe UI", sans-serif;
  --body: "DM Sans", "Segoe UI", Arial, sans-serif;

  min-height: 100vh;
  background: var(--chalk);
  color: var(--text);
  font-family: var(--body);
  font-size: 15px;
  line-height: 1.5;
}

.sdw *, .sdw *::before, .sdw *::after { box-sizing: border-box; }
.sdw button { font-family: inherit; }
.sdw :focus-visible { outline: 2px solid var(--copper); outline-offset: 2px; }

/* ---------- Banner ---------- */

.sdw-banner {
  background-color: var(--indigo);
  background-image:
    repeating-linear-gradient(135deg, #ffffff08 0, #ffffff08 2px, transparent 2px, transparent 6px),
    linear-gradient(180deg, var(--indigo-2), var(--indigo));
  color: #fff;
  padding: 28px 0 44px;
}

.sdw-wrap {
  width: min(1180px, calc(100% - 40px));
  margin-inline: auto;
}

.sdw-back {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 22px;
  padding: 8px 14px 8px 10px;
  border: 1.5px solid #ffffff4d;
  border-radius: 999px;
  background: transparent;
  color: #fff;
  font-size: 14px;
  cursor: pointer;
}

.sdw-back:hover { background: #ffffff1a; }

.sdw-banner h1 {
  margin: 0 0 6px;
  font-family: var(--display);
  font-size: clamp(32px, 5vw, 48px);
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.05;
}

.sdw-banner p { margin: 0; color: #c6d3e6; }

.sdw-main { margin-top: -22px; padding-bottom: 72px; }

/* ---------- Notices ---------- */

.sdw-note {
  margin-bottom: 16px;
  padding: 12px 16px;
  border-radius: 12px;
  border: 1px solid #f3c4c1;
  background: #fdeceb;
  color: #8f1f19;
  font-size: 14px;
}

.sdw-count {
  margin: 0 0 18px;
  padding-top: 4px;
  color: var(--muted);
  font-size: 14px;
}

/* ---------- Grid + card ---------- */

.sdw-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 24px 18px;
}

.sdw-card {
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
  border: 1px solid var(--line);
  border-radius: 18px;
  background: #fff;
  box-shadow: 0 1px 2px #17233f0d;
}

.sdw-media {
  position: relative;
  aspect-ratio: 4 / 5;
  display: grid;
  place-items: center;
  overflow: hidden;
  background: var(--wash);
  border-bottom: 2px dashed var(--thread);
}

.sdw-media img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  transition: transform 0.5s;
}

.sdw-card:hover .sdw-media img { transform: scale(1.04); }
.sdw-card.is-out .sdw-media img { filter: grayscale(0.7); opacity: 0.75; }

.sdw-placeholder { color: var(--indigo-2); opacity: 0.5; }

.sdw-flag {
  position: absolute;
  top: 12px;
  left: 12px;
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--thread);
  color: var(--indigo);
  font-size: 12px;
  font-weight: 700;
}

.sdw-flag.out { background: #4b5563; color: #fff; }

.sdw-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  padding: 14px 14px 16px;
}

.sdw-body h3 {
  margin: 0 0 4px;
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sdw-desc {
  margin: 0 0 10px;
  color: var(--muted);
  font-size: 13px;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.sdw-price {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-bottom: 6px;
}

.sdw-price strong { font-family: var(--display); font-size: 20px; color: var(--indigo); }
.sdw-price del { color: #8a93a3; font-size: 14px; }
.sdw-price span { color: var(--ok); font-size: 13px; font-weight: 700; }

.sdw-stock {
  display: flex;
  align-items: center;
  gap: 7px;
  margin: 0 0 14px;
  color: var(--ok);
  font-size: 13px;
  font-weight: 700;
}

.sdw-stock::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
}

.sdw-stock.out { color: var(--bad); }

.sdw-actions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: auto;
}

/* ---------- Buttons ---------- */

.sdw-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 42px;
  padding: 0 18px;
  border: 2px solid var(--copper);
  border-radius: 999px;
  background: var(--copper);
  color: #fff;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: background 0.2s, border-color 0.2s, color 0.2s;
}

.sdw-btn:hover:not(:disabled) { background: var(--copper-dark); border-color: var(--copper-dark); }

.sdw-btn.line { background: #fff; color: var(--indigo); border-color: var(--line); }
.sdw-btn.line:hover:not(:disabled) { background: #fdeceb; color: var(--bad); border-color: #e8b4b0; }

.sdw-btn:disabled { opacity: 0.55; cursor: not-allowed; }

/* ---------- Empty / loading / error ---------- */

.sdw-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 10px;
  max-width: 560px;
  margin: 12px auto 0;
  padding: 56px 20px;
  border: 2px dashed var(--thread);
  border-radius: 18px;
  background: #fff;
  text-align: center;
  color: var(--muted);
}

.sdw-empty > svg { color: var(--copper); }

.sdw-empty h2 {
  margin: 4px 0 0;
  font-family: var(--display);
  font-size: 26px;
  color: var(--indigo);
}

.sdw-empty p { max-width: 380px; margin: 0 0 10px; }

.sdw-spin { animation: sdw-spin 1s linear infinite; }

@keyframes sdw-spin { to { transform: rotate(360deg); } }

.sdw-skel {
  aspect-ratio: 4 / 5;
  border-radius: 18px;
  background: linear-gradient(90deg, var(--wash) 25%, #edf2f8 50%, var(--wash) 75%);
  background-size: 200% 100%;
  animation: sdw-shimmer 1.4s linear infinite;
}

@keyframes sdw-shimmer { to { background-position: -200% 0; } }

/* ---------- Responsive ---------- */

@media (max-width: 1000px) {
  .sdw-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
}

@media (max-width: 700px) {
  .sdw-wrap { width: calc(100% - 28px); }
  .sdw-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px 12px; }
  .sdw-body { padding: 12px; }
  .sdw-body h3 { font-size: 14px; }
  .sdw-desc { display: none; }
  .sdw-price strong { font-size: 17px; }
  .sdw-btn { font-size: 12px; padding: 0 10px; }
}

@media (max-width: 380px) {
  .sdw-grid { grid-template-columns: minmax(0, 1fr); }
}

@media (prefers-reduced-motion: reduce) {
  .sdw *, .sdw *::before, .sdw *::after { transition: none !important; animation: none !important; }
}
`;

const API_BASE_URL = (
    import.meta.env.VITE_API_URL || "http://localhost:8080/api/v1"
).replace(/\/api\/v1\/?$/, "");

const getImageUrl = (image) => {
    if (!image) return "";

    if (/^https?:\/\//i.test(image)) {
        return image;
    }

    return `${API_BASE_URL}/${image.replace(/^\/+/, "")}`;
};

const FALLBACK_IMAGE =
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=600&q=80";

function MyWishlist() {
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { items, isLoading, isError, message } = useSelector(
        (state) => state.wishlist
    );

    const [addingId, setAddingId] = useState(null);
    const [bagError, setBagError] = useState('');

    // Load wishlist from backend
    useEffect(() => {
        dispatch(getWishlist());
    }, [dispatch]);

    const handleRemove = (id) => {
        dispatch(removeFromWishlist(id));
    };

    // Add to bag, then go to the bag page
    const handleAddToBag = async (item) => {
        const productId = item.productId ?? item.product?.id ?? item.product?.productId;

        if (!productId) {
            setBagError('We couldn\u2019t find this product. Reload the page and try again.');
            return;
        }

        try {
            setBagError('');
            setAddingId(item.id);
            await dispatch(addToCart({ productId, quantity: 1 })).unwrap();
            navigate('/my-cart');
        } catch (e) {
            setBagError(
                typeof e === 'string' ? e : e?.message || 'We couldn\u2019t add this item. Try again.'
            );
        } finally {
            setAddingId(null);
        }
    };

    const formatPrice = (price) =>
        new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(price || 0);

    return (
        <div className="sdw">
            <style>{STYLES}</style>

            <div className="sdw-banner">
                <div className="sdw-wrap">
                    <button className="sdw-back" onClick={() => navigate('/shop')}>
                        <ArrowLeft size={18} />
                        Back to shop
                    </button>
                    <h1>My wishlist</h1>
                    <p>The pieces you've saved for later.</p>
                </div>
            </div>

            <div className="sdw-wrap sdw-main">
                {isLoading && items.length === 0 ? (
                    <div className="sdw-grid" aria-busy="true">
                        {Array.from({ length: 4 }).map((_, i) => (
                            <div className="sdw-skel" key={i} />
                        ))}
                    </div>
                ) : isError && items.length === 0 ? (
                    <div className="sdw-empty">
                        <RefreshCw size={44} />
                        <h2>Wishlist didn't load</h2>
                        <p>{message || 'We couldn\u2019t load your wishlist. Check your connection and try again.'}</p>
                        <button className="sdw-btn" onClick={() => dispatch(getWishlist())}>
                            <RefreshCw size={16} />
                            Try again
                        </button>
                    </div>
                ) : items.length === 0 ? (
                    <div className="sdw-empty">
                        <Heart size={52} />
                        <h2>Nothing saved yet</h2>
                        <p>Tap the heart on any product and it will show up here.</p>
                        <button className="sdw-btn" onClick={() => navigate('/shop')}>
                            <ShoppingBag size={16} />
                            Explore products
                        </button>
                    </div>
                ) : (
                    <>
                        <p className="sdw-count" aria-live="polite">
                            {items.length} saved {items.length === 1 ? 'item' : 'items'}
                        </p>

                        {isError && <div className="sdw-note" role="alert">{message}</div>}
                        {bagError && <div className="sdw-note" role="alert">{bagError}</div>}

                        <div className="sdw-grid">
                            {items.map((item) => {
                                const out = !(item.stock > 0);
                                const hasDiscount =
                                    item.compareAtPrice &&
                                    Number(item.compareAtPrice) > Number(item.price);
                                const off = hasDiscount
                                    ? Math.round(
                                        ((item.compareAtPrice - item.price) / item.compareAtPrice) * 100
                                    )
                                    : 0;

                                return (
                                    <article
                                        className={`sdw-card ${out ? 'is-out' : ''}`}
                                        key={item.id}
                                    >
                                        <div className="sdw-media">
                                            {item.imageUrl ? (
                                                <img
                                                    src={getImageUrl(item.imageUrl)}
                                                    alt={item.productName || 'Wishlist product'}
                                                    loading="lazy"
                                                    onError={(e) => {
                                                        e.currentTarget.onerror = null;
                                                        e.currentTarget.src = FALLBACK_IMAGE;
                                                    }}
                                                />
                                            ) : (
                                                <Package className="sdw-placeholder" size={52} />
                                            )}
                                            {out && <span className="sdw-flag out">Sold out</span>}
                                        </div>

                                        <div className="sdw-body">
                                            <h3>{item.productName}</h3>
                                            <p className="sdw-desc">
                                                {item.description || 'Fresh from Sneha Denim'}
                                            </p>

                                            <div className="sdw-price">
                                                <strong>{formatPrice(item.price)}</strong>
                                                {hasDiscount && <del>{formatPrice(item.compareAtPrice)}</del>}
                                                {off > 0 && <span>{off}% off</span>}
                                            </div>

                                            <p className={`sdw-stock ${out ? 'out' : ''}`}>
                                                {out ? 'Out of stock' : 'In stock'}
                                            </p>

                                            <div className="sdw-actions">
                                                <button
                                                    className="sdw-btn"
                                                    onClick={() => handleAddToBag(item)}
                                                    disabled={out || addingId === item.id}
                                                >
                                                    <ShoppingBag size={16} />
                                                    {out
                                                        ? 'Out of stock'
                                                        : addingId === item.id
                                                            ? 'Adding...'
                                                            : 'Add to bag'}
                                                </button>

                                                <button
                                                    className="sdw-btn line"
                                                    onClick={() => handleRemove(item.id)}
                                                    disabled={isLoading}
                                                >
                                                    <Trash2 size={16} />
                                                    Remove
                                                </button>
                                            </div>
                                        </div>
                                    </article>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}

export default MyWishlist;