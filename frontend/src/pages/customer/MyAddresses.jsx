import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
    MapPin,
    ArrowLeft,
    Plus,
    X,
    Trash2,
    Home,
    Briefcase,
    Check,
    Phone,
    AlertCircle,
} from 'lucide-react';

import addressService from '../../features/addresses/addressService';

const ADDRESS_TYPES = [
    { value: 'Home', icon: Home },
    { value: 'Work', icon: Briefcase },
    { value: 'Other', icon: MapPin },
];

const EMPTY_FORM = {
    fullName: '',
    phone: '',
    addressLine: '',
    city: '',
    state: '',
    pincode: '',
    addressType: 'Home',
};

const typeIcon = (type) =>
    (ADDRESS_TYPES.find((t) => t.value === type) || ADDRESS_TYPES[2]).icon;

function MyAddresses() {
    const [addresses, setAddresses] = useState([]);
    const [showForm, setShowForm] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [error, setError] = useState('');
    const [formData, setFormData] = useState(EMPTY_FORM);

    // Load addresses from the backend
    const fetchAddresses = async () => {
        try {
            setError('');
            const data = await addressService.getAddresses();
            setAddresses(data);
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load addresses. Please try again.'
            );
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchAddresses();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData((previous) => ({ ...previous, [name]: value }));
    };

    const closeForm = () => {
        setShowForm(false);
        setFormData(EMPTY_FORM);
    };

    // Add address through the backend
    const handleAddAddress = async (e) => {
        e.preventDefault();

        try {
            setIsSaving(true);
            setError('');

            const newAddress = await addressService.addAddress(formData);

            setAddresses((previous) => [
                newAddress,
                ...previous.map((address) => ({
                    ...address,
                    isDefault: newAddress.isDefault ? false : address.isDefault,
                })),
            ]);

            closeForm();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to save address. Please try again.'
            );
        } finally {
            setIsSaving(false);
        }
    };

    // Delete address through the backend
    const handleDeleteAddress = async (id) => {
        if (!window.confirm('Delete this address?')) return;

        try {
            setError('');
            await addressService.deleteAddress(id);
            await fetchAddresses();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to delete address. Please try again.'
            );
        }
    };

    // Set default address through the backend
    const handleSetDefault = async (id) => {
        try {
            setError('');
            await addressService.setDefaultAddress(id);

            setAddresses((previous) =>
                previous.map((address) => ({
                    ...address,
                    isDefault: address.id === id,
                }))
            );
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update default address. Please try again.'
            );
        }
    };

    return (
        <div className="ad-page">
            <style>{`
                .ad-page {
                    --ad-ink: #12294a;
                    --ad-text: #0f1c2e;
                    --ad-muted: #5b6b82;
                    --ad-line: #d6dfeb;
                    --ad-tint: #e3ecf7;
                    --ad-sage: #8fb4de;
                    --ad-bg: #f2f5f9;
                    min-height: 100vh;
                    padding-bottom: 72px;
                    background: var(--ad-bg);
                    color: var(--ad-text);
                }
                .ad-page *, .ad-page *::before, .ad-page *::after { box-sizing: border-box; }
                .ad-container { width: min(1040px, calc(100% - 40px)); margin-inline: auto; }

                .ad-topbar { padding: 22px 0 26px; }
                .ad-back {
                    display: inline-flex; align-items: center; gap: 8px;
                    color: var(--ad-muted); font-size: 13px; font-weight: 600;
                    text-decoration: none; transition: color .2s;
                }
                .ad-back:hover { color: var(--ad-ink); }

                .ad-header {
                    display: flex; align-items: center; justify-content: space-between;
                    gap: 20px; flex-wrap: wrap;
                    padding: 30px 32px; border-radius: 24px;
                    background: linear-gradient(135deg, #12294a 0%, #1e4170 55%, #2f5d8f 100%); color: #fff;
                    position: relative; overflow: hidden;
                }
                .ad-header::after {
                    content: ""; position: absolute; inset: 10px 14px;
                    border: 2px dashed rgba(255,255,255,.28); border-radius: 18px; pointer-events: none;
                }
                .ad-header > div, .ad-header > button { position: relative; z-index: 1; }
                .ad-header h1 {
                    margin: 0 0 4px; font-size: clamp(24px, 3.4vw, 32px);
                    font-weight: 750; letter-spacing: -1px; line-height: 1.15;
                }
                .ad-header p { margin: 0; color: rgba(255, 255, 255, 0.8); font-size: 14px; }

                .ad-btn {
                    display: inline-flex; align-items: center; justify-content: center; gap: 8px;
                    padding: 12px 20px; border: 1px solid transparent; border-radius: 6px;
                    font: inherit; font-size: 13px; font-weight: 700; cursor: pointer;
                    transition: background .2s, color .2s, border-color .2s, transform .2s;
                }
                .ad-btn:disabled { opacity: .65; cursor: not-allowed; }
                .ad-btn-sage { background: var(--ad-sage); color: var(--ad-ink); }
                .ad-btn-sage:hover { background: #a9c7e8; }
                .ad-btn-solid { background: var(--ad-ink); color: #fff; }
                .ad-btn-solid:hover:not(:disabled) { background: #234a73; }
                .ad-btn-ghost { background: #fff; color: var(--ad-muted); border-color: var(--ad-line); }
                .ad-btn-ghost:hover { border-color: var(--ad-ink); color: var(--ad-ink); }

                .ad-btn:focus-visible, .ad-back:focus-visible, .ad-action:focus-visible,
                .ad-input:focus-visible, .ad-pill input:focus-visible + span {
                    outline: 2px solid var(--ad-ink); outline-offset: 2px;
                }

                .ad-error {
                    display: flex; align-items: center; gap: 10px;
                    margin: 16px 0 0; padding: 12px 16px;
                    border: 1px solid #fecdca; border-radius: 12px;
                    background: #fef3f2; color: #b42318; font-size: 13px;
                }

                /* Form */
                .ad-form {
                    margin-top: 16px; padding: 28px;
                    border: 1px solid var(--ad-line); border-radius: 18px; background: #fff;
                    animation: ad-in .25s ease;
                }
                .ad-form-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 22px; }
                .ad-form-head h2 { margin: 0; color: var(--ad-ink); font-size: 20px; font-weight: 750; letter-spacing: -.4px; }
                .ad-close {
                    width: 34px; height: 34px; display: grid; place-items: center;
                    border: 0; border-radius: 50%; background: var(--ad-tint);
                    color: var(--ad-ink); cursor: pointer;
                }
                .ad-form-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
                .ad-field { display: flex; flex-direction: column; gap: 6px; }
                .ad-field.is-full { grid-column: 1 / -1; }
                .ad-field > label, .ad-legend { color: var(--ad-muted); font-size: 12px; font-weight: 700; }
                .ad-input {
                    width: 100%; padding: 12px 14px;
                    border: 1px solid var(--ad-line); border-radius: 12px; background: #fafcfe;
                    color: var(--ad-text); font: inherit; font-size: 14px;
                    transition: border-color .2s, box-shadow .2s, background .2s;
                }
                .ad-input::placeholder { color: #8291a5; }
                .ad-input:focus { outline: none; border-color: var(--ad-ink); background: #fff; box-shadow: 0 0 0 3px #2f5d8f1a; }
                textarea.ad-input { min-height: 88px; resize: vertical; }

                .ad-types { display: flex; gap: 10px; flex-wrap: wrap; border: 0; margin: 0; padding: 0; }
                .ad-pill { cursor: pointer; }
                .ad-pill input { position: absolute; opacity: 0; pointer-events: none; }
                .ad-pill span {
                    display: inline-flex; align-items: center; gap: 8px;
                    padding: 10px 16px; border: 1px solid var(--ad-line); border-radius: 999px;
                    background: #fff; color: var(--ad-muted); font-size: 13px; font-weight: 600;
                    transition: all .2s;
                }
                .ad-pill:hover span { border-color: var(--ad-ink); }
                .ad-pill input:checked + span { border-color: var(--ad-ink); background: var(--ad-ink); color: #fff; }

                .ad-form-actions { display: flex; justify-content: flex-end; gap: 10px; margin-top: 22px; }

                /* Cards */
                .ad-grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 14px; margin-top: 16px; }
                .ad-card {
                    display: flex; flex-direction: column;
                    border: 1px solid var(--ad-line); border-radius: 18px; background: #fff;
                    transition: border-color .2s, box-shadow .2s;
                }
                .ad-card:hover { box-shadow: 0 12px 30px rgba(15, 34, 64, 0.10); }
                .ad-card.is-default { border-color: var(--ad-ink); }
                .ad-card-body { padding: 22px 22px 18px; }
                .ad-card-top { display: flex; align-items: center; gap: 12px; margin-bottom: 16px; }
                .ad-type-icon {
                    width: 42px; height: 42px; display: grid; place-items: center;
                    border-radius: 10px; background: var(--ad-tint); color: var(--ad-ink);
                }
                .ad-card.is-default .ad-type-icon { background: var(--ad-ink); color: #fff; }
                .ad-type-name { color: var(--ad-ink); font-size: 15px; font-weight: 700; }
                .ad-badge {
                    margin-left: auto; display: inline-flex; align-items: center; gap: 4px;
                    padding: 4px 10px; border-radius: 999px;
                    background: var(--ad-tint); color: var(--ad-ink);
                    font-size: 11px; font-weight: 700;
                }
                .ad-card h3 { margin: 0 0 6px; color: var(--ad-text); font-size: 16px; font-weight: 700; }
                .ad-phone { display: flex; align-items: center; gap: 6px; margin: 0 0 12px; color: var(--ad-muted); font-size: 13px; }
                .ad-line { margin: 0; color: var(--ad-muted); font-size: 14px; line-height: 1.6; }
                .ad-card-actions { display: flex; border-top: 1px solid var(--ad-line); }
                .ad-action {
                    flex: 1; display: flex; align-items: center; justify-content: center; gap: 8px;
                    padding: 13px; border: 0; background: transparent;
                    color: var(--ad-muted); font: inherit; font-size: 13px; font-weight: 600; cursor: pointer;
                    transition: background .2s, color .2s;
                }
                .ad-action + .ad-action { border-left: 1px solid var(--ad-line); }
                .ad-action:hover { background: var(--ad-tint); color: var(--ad-ink); }
                .ad-action.is-danger { color: #b04a4a; }
                .ad-action.is-danger:hover { background: #fef3f2; color: #b42318; }

                /* Empty + loading */
                .ad-empty {
                    display: flex; flex-direction: column; align-items: center;
                    margin-top: 16px; padding: 64px 20px; text-align: center;
                    border: 1px dashed #b7c9de; border-radius: 18px; background: #fff;
                }
                .ad-empty-icon {
                    width: 68px; height: 68px; display: grid; place-items: center;
                    margin-bottom: 18px; border-radius: 50%;
                    background: var(--ad-tint); color: var(--ad-ink);
                }
                .ad-empty h2 { margin: 0 0 6px; color: var(--ad-ink); font-size: 20px; }
                .ad-empty p { margin: 0 0 22px; max-width: 340px; color: var(--ad-muted); font-size: 13px; line-height: 1.6; }

                .ad-skeleton {
                    height: 190px; border: 1px solid var(--ad-line); border-radius: 8px;
                    background: linear-gradient(100deg, #fff 30%, #e3ecf7 50%, #fff 70%);
                    background-size: 200% 100%; animation: ad-shimmer 1.3s linear infinite;
                }

                @keyframes ad-shimmer { to { background-position: -200% 0; } }
                @keyframes ad-in { from { opacity: 0; transform: translateY(-6px); } to { opacity: 1; transform: none; } }

                @media (max-width: 760px) {
                    .ad-grid, .ad-form-grid { grid-template-columns: 1fr; }
                    .ad-header { padding: 24px 20px; }
                    .ad-form { padding: 20px; }
                    .ad-form-actions { flex-direction: column-reverse; }
                    .ad-form-actions .ad-btn { width: 100%; }
                }
                @media (prefers-reduced-motion: reduce) {
                    .ad-form, .ad-skeleton { animation: none; }
                    .ad-btn, .ad-card, .ad-action, .ad-pill span { transition: none; }
                }
            `}</style>

            <div className="ad-container">
                <div className="ad-topbar">
                    <Link to="/my-account" className="ad-back">
                        <ArrowLeft size={16} />
                        Back to My Account
                    </Link>
                </div>

                <header className="ad-header">
                    <div>
                        <h1>My Addresses</h1>
                        <p>Manage your delivery addresses.</p>
                    </div>

                    {!showForm && (
                        <button
                            className="ad-btn ad-btn-sage"
                            onClick={() => setShowForm(true)}
                        >
                            <Plus size={18} />
                            Add new address
                        </button>
                    )}
                </header>

                {error && (
                    <div className="ad-error" role="alert">
                        <AlertCircle size={18} />
                        {error}
                    </div>
                )}

                {showForm && (
                    <form className="ad-form" onSubmit={handleAddAddress}>
                        <div className="ad-form-head">
                            <h2>Add delivery address</h2>
                            <button
                                type="button"
                                className="ad-close"
                                onClick={closeForm}
                                aria-label="Close form"
                            >
                                <X size={18} />
                            </button>
                        </div>

                        <div className="ad-form-grid">
                            <div className="ad-field">
                                <label htmlFor="fullName">Full name</label>
                                <input
                                    id="fullName"
                                    className="ad-input"
                                    name="fullName"
                                    placeholder="e.g. Ravi Kumar"
                                    value={formData.fullName}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="ad-field">
                                <label htmlFor="phone">Phone number</label>
                                <input
                                    id="phone"
                                    className="ad-input"
                                    name="phone"
                                    type="tel"
                                    placeholder="10-digit mobile number"
                                    value={formData.phone}
                                    onChange={handleChange}
                                    pattern="[0-9]{10}"
                                    title="Enter a valid 10-digit phone number"
                                    required
                                />
                            </div>

                            <div className="ad-field is-full">
                                <label htmlFor="addressLine">Address</label>
                                <textarea
                                    id="addressLine"
                                    className="ad-input"
                                    name="addressLine"
                                    placeholder="House No, Street, Area"
                                    value={formData.addressLine}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="ad-field">
                                <label htmlFor="city">City</label>
                                <input
                                    id="city"
                                    className="ad-input"
                                    name="city"
                                    placeholder="City"
                                    value={formData.city}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="ad-field">
                                <label htmlFor="state">State</label>
                                <input
                                    id="state"
                                    className="ad-input"
                                    name="state"
                                    placeholder="State"
                                    value={formData.state}
                                    onChange={handleChange}
                                    required
                                />
                            </div>

                            <div className="ad-field">
                                <label htmlFor="pincode">PIN code</label>
                                <input
                                    id="pincode"
                                    className="ad-input"
                                    name="pincode"
                                    placeholder="6-digit PIN code"
                                    value={formData.pincode}
                                    onChange={handleChange}
                                    pattern="[0-9]{6}"
                                    title="Enter a valid 6-digit PIN code"
                                    required
                                />
                            </div>

                            <fieldset className="ad-field ad-types">
                                <legend className="ad-legend">Address type</legend>
                                {ADDRESS_TYPES.map(({ value, icon: Icon }) => (
                                    <label className="ad-pill" key={value}>
                                        <input
                                            type="radio"
                                            name="addressType"
                                            value={value}
                                            checked={formData.addressType === value}
                                            onChange={handleChange}
                                        />
                                        <span>
                                            <Icon size={16} />
                                            {value}
                                        </span>
                                    </label>
                                ))}
                            </fieldset>
                        </div>

                        <div className="ad-form-actions">
                            <button
                                type="button"
                                className="ad-btn ad-btn-ghost"
                                onClick={closeForm}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                className="ad-btn ad-btn-solid"
                                disabled={isSaving}
                            >
                                {isSaving ? 'Saving...' : 'Save address'}
                            </button>
                        </div>
                    </form>
                )}

                {isLoading ? (
                    <div className="ad-grid" aria-busy="true" aria-label="Loading addresses">
                        <div className="ad-skeleton" />
                        <div className="ad-skeleton" />
                    </div>
                ) : addresses.length === 0 ? (
                    !showForm && (
                        <div className="ad-empty">
                            <span className="ad-empty-icon">
                                <MapPin size={30} />
                            </span>
                            <h2>No addresses saved yet</h2>
                            <p>
                                Add your delivery address to make checkout easier and
                                faster.
                            </p>
                            <button
                                className="ad-btn ad-btn-solid"
                                onClick={() => setShowForm(true)}
                            >
                                <Plus size={18} />
                                Add your first address
                            </button>
                        </div>
                    )
                ) : (
                    <div className="ad-grid">
                        {addresses.map((address) => {
                            const Icon = typeIcon(address.addressType);

                            return (
                                <article
                                    className={`ad-card ${address.isDefault ? 'is-default' : ''}`}
                                    key={address.id}
                                >
                                    <div className="ad-card-body">
                                        <div className="ad-card-top">
                                            <span className="ad-type-icon">
                                                <Icon size={20} />
                                            </span>
                                            <span className="ad-type-name">
                                                {address.addressType}
                                            </span>
                                            {address.isDefault && (
                                                <span className="ad-badge">
                                                    <Check size={12} />
                                                    Default
                                                </span>
                                            )}
                                        </div>

                                        <h3>{address.fullName}</h3>
                                        <p className="ad-phone">
                                            <Phone size={14} />
                                            {address.phone}
                                        </p>
                                        <p className="ad-line">{address.addressLine}</p>
                                        <p className="ad-line">
                                            {address.city}, {address.state} - {address.pincode}
                                        </p>
                                    </div>

                                    <div className="ad-card-actions">
                                        {!address.isDefault && (
                                            <button
                                                className="ad-action"
                                                onClick={() => handleSetDefault(address.id)}
                                            >
                                                <Check size={16} />
                                                Set as default
                                            </button>
                                        )}
                                        <button
                                            className="ad-action is-danger"
                                            onClick={() => handleDeleteAddress(address.id)}
                                        >
                                            <Trash2 size={16} />
                                            Delete
                                        </button>
                                    </div>
                                </article>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
}

export default MyAddresses;