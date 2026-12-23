
import { useEffect, useMemo, useState } from 'react';
import api from '../../services/api';
import {
    TicketPercent,
    Plus,
    Search,
    Edit,
    Trash2,
    Power,
    X,
    CalendarDays,
    Tag,
    Users,
    TrendingUp,
    RefreshCw,
    Package,
    AlertCircle,
    CheckCircle2
} from 'lucide-react';

const initialForm = {
    code: '',
    description: '',
    discountType: 'PERCENTAGE',
    discountValue: '',
    minimumOrderAmount: '',
    maximumDiscountAmount: '',
    firstOrderOnly: false,
    usageLimit: '',
    perUserUsageLimit: '1',
    startDate: '',
    expiryDate: '',
    productIds: [],
    active: true
};

function getArray(data) {
    if (Array.isArray(data)) return data;
    if (Array.isArray(data?.content)) return data.content;
    if (Array.isArray(data?.data)) return data.data;
    if (Array.isArray(data?.data?.content)) return data.data.content;
    return [];
}

// The /admin/products API returns Cloudinary URLs in imageUrl and imageUrls.
// Keep absolute Cloudinary URLs unchanged; do not prepend the API host.
function getProductImage(product) {
    // The live /admin/products response uses imageUrl and imageUrls.
    const candidates = [
        product?.imageUrl,
        Array.isArray(product?.imageUrls) ? product.imageUrls[0] : null,
        product?.thumbnailUrl,
        product?.thumbnail
    ];

    const image = candidates.find(value =>
        typeof value === 'string' && value.trim().length > 0
    );

    // Cloudinary URLs are absolute HTTPS URLs. Return them unchanged.
    return image ? image.trim() : '';
}

function ProductThumbnail({ imageUrl, productName, onPreview }) {
    const [imageFailed, setImageFailed] = useState(false);

    if (!imageUrl || imageFailed) {
        return (
            <div
                className="coupon-product-image-placeholder"
                title={imageFailed ? 'Image URL failed to load' : 'No product image URL'}
                aria-label="Product image unavailable"
            >
                <Package size={22} />
            </div>
        );
    }

    return (
        <div className="coupon-product-image-wrap">
            <img
                src={imageUrl}
                alt={productName || 'Product'}
                className="coupon-product-image"
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
                onClick={event => {
                    event.preventDefault();
                    event.stopPropagation();
                    onPreview(imageUrl);
                }}
                onError={() => {
                    console.error('Product image failed to load:', imageUrl);
                    setImageFailed(true);
                }}
            />
        </div>
    );
}

function formatDate(date) {
    if (!date) return 'No expiry';
    return new Date(date).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
    });
}

function AdminCoupons() {
    const [coupons, setCoupons] = useState([]);
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [showForm, setShowForm] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('ALL');
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [form, setForm] = useState(initialForm);
    const [previewImage, setPreviewImage] = useState(null);

    const loadData = async () => {
        setLoading(true);
        setError('');

        try {
            const [couponResponse, productResponse] = await Promise.all([
                api.get('/admin/coupons'),
                api.get('/admin/products')
            ]);

            setCoupons(getArray(couponResponse.data));
            setProducts(getArray(productResponse.data));
        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to load coupons or products. Please check your admin API.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const updateField = (name, value) => {
        setForm(previous => ({
            ...previous,
            [name]: value
        }));
    };

    const openCreateForm = () => {
        setEditingId(null);
        setForm({ ...initialForm });
        setError('');
        setSuccess('');
        setShowForm(true);
    };

    const openEditForm = (coupon) => {
        setEditingId(coupon.id);

        setForm({
            code: coupon.code || '',
            description: coupon.description || '',
            discountType: coupon.discountType || 'PERCENTAGE',
            discountValue: coupon.discountValue ?? '',
            minimumOrderAmount: coupon.minimumOrderAmount ?? '',
            maximumDiscountAmount: coupon.maximumDiscountAmount ?? '',
            firstOrderOnly: Boolean(coupon.firstOrderOnly),
            usageLimit: coupon.usageLimit ?? '',
            perUserUsageLimit: coupon.perUserUsageLimit ?? '',
            startDate: coupon.startDate
                ? coupon.startDate.slice(0, 16)
                : '',
            expiryDate: coupon.expiryDate
                ? coupon.expiryDate.slice(0, 16)
                : '',
            productIds: coupon.productIds || [],
            active: coupon.active !== false
        });

        setError('');
        setSuccess('');
        setShowForm(true);
    };

    const handleProductSelection = (productId) => {
        const id = Number(productId);

        setForm(previous => ({
            ...previous,
            productIds: previous.productIds.includes(id)
                ? previous.productIds.filter(item => item !== id)
                : [...previous.productIds, id]
        }));
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        setError('');
        setSuccess('');

        if (!form.code.trim()) {
            setError('Please enter a coupon code.');
            return;
        }

        if (!form.discountValue || Number(form.discountValue) <= 0) {
            setError('Discount value must be greater than zero.');
            return;
        }

        if (!form.firstOrderOnly && form.productIds.length === 0) {
            setError('Please select at least one eligible product.');
            return;
        }

        if (
            form.startDate &&
            form.expiryDate &&
            new Date(form.expiryDate) <= new Date(form.startDate)
        ) {
            setError('Expiry date must be after the start date.');
            return;
        }

        const payload = {
            code: form.code.trim().toUpperCase(),
            description: form.description.trim(),
            discountType: form.discountType,
            discountValue: Number(form.discountValue),
            minimumOrderAmount: form.minimumOrderAmount === ''
                ? null : Number(form.minimumOrderAmount),
            maximumDiscountAmount: form.maximumDiscountAmount === ''
                ? null : Number(form.maximumDiscountAmount),
            firstOrderOnly: form.firstOrderOnly,
            usageLimit: form.usageLimit === ''
                ? null : Number(form.usageLimit),
            perUserUsageLimit: form.perUserUsageLimit === ''
                ? null : Number(form.perUserUsageLimit),
            startDate: form.startDate || null,
            expiryDate: form.expiryDate || null,
            productIds: form.firstOrderOnly ? [] : form.productIds,
            active: form.active
        };

        setSaving(true);

        try {
            if (editingId) {
                await api.put(`/admin/coupons/${editingId}`, payload);
                setSuccess('Coupon updated successfully.');
            } else {
                await api.post('/admin/coupons', payload);
                setSuccess('Coupon created successfully.');
            }

            setShowForm(false);
            setEditingId(null);
            setForm({ ...initialForm });
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.response?.data?.error ||
                'Unable to save coupon. Please check the entered details.'
            );
        } finally {
            setSaving(false);
        }
    };

    const deactivateCoupon = async (coupon) => {
        if (!window.confirm(`Deactivate coupon ${coupon.code}?`)) return;

        setError('');
        setSuccess('');

        try {
            await api.patch(`/admin/coupons/${coupon.id}/deactivate`);
            setSuccess(`${coupon.code} deactivated successfully.`);
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to deactivate coupon.'
            );
        }
    };

    const deleteCoupon = async (coupon) => {
        if (!window.confirm(`Delete coupon ${coupon.code}?`)) return;

        setError('');
        setSuccess('');

        try {
            await api.delete(`/admin/coupons/${coupon.id}`);
            setSuccess(`${coupon.code} deleted successfully.`);
            await loadData();
        } catch (err) {
            setError(
                err.response?.data?.message || 'Unable to delete coupon.'
            );
        }
    };

    const filteredCoupons = useMemo(() => {
        return coupons.filter(coupon => {
            const matchesSearch =
                coupon.code?.toLowerCase().includes(search.toLowerCase()) ||
                coupon.description?.toLowerCase().includes(search.toLowerCase());

            const expired = coupon.expiryDate &&
                new Date(coupon.expiryDate) < new Date();

            const matchesFilter =
                filter === 'ALL' ||
                (filter === 'ACTIVE' && coupon.active && !expired) ||
                (filter === 'INACTIVE' && !coupon.active) ||
                (filter === 'EXPIRED' && expired);

            return matchesSearch && matchesFilter;
        });
    }, [coupons, search, filter]);

    const activeCount = coupons.filter(c =>
        c.active && (!c.expiryDate || new Date(c.expiryDate) >= new Date())
    ).length;

    const expiredCount = coupons.filter(c =>
        c.expiryDate && new Date(c.expiryDate) < new Date()
    ).length;

    const totalUsage = coupons.reduce(
        (total, coupon) => total + (Number(coupon.usageCount) || 0),
        0
    );

    const getStatus = (coupon) => {
        if (!coupon.active) return 'INACTIVE';

        if (coupon.expiryDate &&
            new Date(coupon.expiryDate) < new Date()) {
            return 'EXPIRED';
        }

        return 'ACTIVE';
    };

    return (
        <div className="coupon-page">
            <style>{`
                .coupon-page {
                    color: #172033;
                    font-family: Inter, Arial, sans-serif;
                }

                .coupon-page * { box-sizing: border-box; }

                .coupon-header {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 15px;
                    margin-bottom: 27px;
                    flex-wrap: wrap;
                }

                .coupon-heading h1 {
                    margin: 0;
                    font-size: 27px;
                    font-weight: 800;
                }

                .coupon-heading p {
                    margin: 7px 0 0;
                    color: #8993a4;
                    font-size: 13px;
                }

                .coupon-primary-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 9px;
                    border: 0;
                    border-radius: 10px;
                    background: #168b45;
                    color: white;
                    padding: 12px 18px;
                    font-size: 13px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .coupon-primary-btn:hover { background: #10763a; }

                .coupon-stats {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 17px;
                    margin-bottom: 25px;
                }

                .coupon-stat {
                    background: white;
                    border: 1px solid #edf0f4;
                    border-radius: 13px;
                    padding: 19px;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                }

                .coupon-stat-icon {
                    width: 44px;
                    height: 44px;
                    border-radius: 12px;
                    display: grid;
                    place-items: center;
                    background: #eaf7ed;
                    color: #168b45;
                    flex-shrink: 0;
                }

                .coupon-stat small {
                    display: block;
                    color: #8b95a5;
                    font-size: 11px;
                    font-weight: 600;
                }

                .coupon-stat strong {
                    display: block;
                    margin-top: 5px;
                    font-size: 22px;
                    font-weight: 800;
                }

                .coupon-alert {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    padding: 12px 15px;
                    border-radius: 9px;
                    margin-bottom: 17px;
                    font-size: 13px;
                }

                .coupon-alert.error {
                    background: #fff0f0;
                    color: #c43c3c;
                }

                .coupon-alert.success {
                    background: #eaf8ee;
                    color: #168b45;
                }

                .coupon-toolbar {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: 13px;
                    flex-wrap: wrap;
                    margin-bottom: 16px;
                }

                .coupon-search {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    background: white;
                    border: 1px solid #e7ebf0;
                    border-radius: 9px;
                    padding: 0 12px;
                    width: 290px;
                    max-width: 100%;
                    color: #9aa3b1;
                }

                .coupon-search input {
                    width: 100%;
                    border: 0;
                    outline: 0;
                    padding: 12px 0;
                    font-size: 13px;
                    color: #172033;
                }

                .coupon-filter {
                    border: 1px solid #e7ebf0;
                    background: white;
                    border-radius: 9px;
                    padding: 11px 13px;
                    color: #526074;
                    font-size: 13px;
                    outline: none;
                }

                .coupon-table-wrap {
                    background: white;
                    border: 1px solid #edf0f4;
                    border-radius: 13px;
                    overflow-x: auto;
                }

                .coupon-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 850px;
                }

                .coupon-table th {
                    background: #fafbfc;
                    padding: 15px 17px;
                    text-align: left;
                    font-size: 10px;
                    color: #8993a4;
                    letter-spacing: .8px;
                    text-transform: uppercase;
                    font-weight: 800;
                    border-bottom: 1px solid #edf0f4;
                }

                .coupon-table td {
                    padding: 16px 17px;
                    border-bottom: 1px solid #f0f2f5;
                    font-size: 12px;
                    color: #526074;
                }

                .coupon-table tr:last-child td { border-bottom: 0; }

                .coupon-code {
                    font-weight: 800;
                    color: #172033;
                    font-size: 13px;
                    letter-spacing: .5px;
                }

                .coupon-description {
                    display: block;
                    margin-top: 4px;
                    color: #929baa;
                    font-size: 11px;
                    max-width: 180px;
                }

                .coupon-status {
                    display: inline-flex;
                    padding: 6px 9px;
                    border-radius: 20px;
                    font-size: 10px;
                    font-weight: 800;
                }

                .coupon-status.ACTIVE {
                    color: #168b45;
                    background: #eaf7ed;
                }

                .coupon-status.INACTIVE {
                    color: #687386;
                    background: #eef0f3;
                }

                .coupon-status.EXPIRED {
                    color: #c27a20;
                    background: #fff5e5;
                }

                .coupon-actions {
                    display: flex;
                    gap: 7px;
                }

                .coupon-action {
                    width: 32px;
                    height: 32px;
                    display: grid;
                    place-items: center;
                    border: 1px solid #e9edf2;
                    border-radius: 8px;
                    background: white;
                    color: #647084;
                    cursor: pointer;
                }

                .coupon-action:hover {
                    background: #f0f8f2;
                    color: #168b45;
                }

                .coupon-action.delete:hover {
                    background: #fff0f0;
                    color: #d33d3d;
                }

                .coupon-empty {
                    padding: 55px 20px;
                    text-align: center;
                    color: #929baa;
                }

                .coupon-empty svg { margin-bottom: 12px; }

                .coupon-empty h3 {
                    color: #344054;
                    margin: 0 0 7px;
                    font-size: 16px;
                }

                .coupon-empty p {
                    margin: 0;
                    font-size: 12px;
                }

                .coupon-modal-backdrop {
                    position: fixed;
                    inset: 0;
                    z-index: 1000;
                    background: rgba(15, 23, 42, .55);
                    display: flex;
                    justify-content: center;
                    align-items: center;
                    padding: 18px;
                }

                .coupon-modal {
                    width: 100%;
                    max-width: 760px;
                    max-height: 92vh;
                    overflow-y: auto;
                    background: white;
                    border-radius: 16px;
                    box-shadow: 0 20px 70px rgba(0,0,0,.2);
                }

                .coupon-modal-header {
                    padding: 22px 25px;
                    border-bottom: 1px solid #edf0f4;
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    position: sticky;
                    top: 0;
                    background: white;
                    z-index: 2;
                }

                .coupon-modal-header h2 {
                    margin: 0;
                    font-size: 19px;
                }

                .coupon-modal-header p {
                    margin: 5px 0 0;
                    font-size: 12px;
                    color: #929baa;
                }

                .coupon-close {
                    border: 0;
                    background: #f3f5f7;
                    width: 34px;
                    height: 34px;
                    border-radius: 8px;
                    display: grid;
                    place-items: center;
                    cursor: pointer;
                }

                .coupon-form {
                    padding: 23px 25px 25px;
                }

                .coupon-form-section {
                    margin-bottom: 23px;
                }

                .coupon-form-section h3 {
                    font-size: 13px;
                    margin: 0 0 15px;
                    font-weight: 800;
                    color: #344054;
                }

                .coupon-form-grid {
                    display: grid;
                    grid-template-columns: repeat(2, minmax(0, 1fr));
                    gap: 15px;
                }

                .coupon-field {
                    display: flex;
                    flex-direction: column;
                    gap: 7px;
                }

                .coupon-field.full { grid-column: 1 / -1; }

                .coupon-field label {
                    color: #596579;
                    font-size: 11px;
                    font-weight: 700;
                }

                .coupon-field input,
                .coupon-field select,
                .coupon-field textarea {
                    width: 100%;
                    border: 1px solid #e2e7ed;
                    border-radius: 8px;
                    padding: 11px 12px;
                    font-size: 12px;
                    color: #172033;
                    outline: none;
                    background: white;
                }

                .coupon-field input:focus,
                .coupon-field select:focus,
                .coupon-field textarea:focus {
                    border-color: #168b45;
                    box-shadow: 0 0 0 3px rgba(22,139,69,.08);
                }

                .coupon-field textarea {
                    min-height: 70px;
                    resize: vertical;
                }

                .coupon-checkbox {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    background: #f8faf9;
                    border: 1px solid #e9eee9;
                    padding: 13px;
                    border-radius: 9px;
                    font-size: 12px;
                    color: #526074;
                    cursor: pointer;
                }

                .coupon-checkbox input {
                    accent-color: #168b45;
                    width: 16px;
                    height: 16px;
                }

                .coupon-product-list {
                    max-height: 190px;
                    overflow-y: auto;
                    border: 1px solid #e7ebf0;
                    border-radius: 9px;
                    padding: 7px;
                }

                .coupon-product-option {
                    display: grid !important;
                    grid-template-columns: 20px 64px minmax(0, 1fr) auto !important;
                    align-items: center !important;
                    column-gap: 12px !important;
                    width: 100% !important;
                    min-height: 82px !important;
                    padding: 10px 12px !important;
                    border-bottom: 1px solid #f0f2f5;
                    font-size: 12px;
                    cursor: pointer;
                    text-align: left;
                    box-sizing: border-box;
                }

                .coupon-product-option:last-child { border-bottom: 0; }

                .coupon-product-option input[type="checkbox"] {
                    display: block !important;
                    width: 17px !important;
                    height: 17px !important;
                    min-width: 17px !important;
                    max-width: 17px !important;
                    margin: 0 !important;
                    padding: 0 !important;
                    flex: none !important;
                    accent-color: #168b45;
                }

                .coupon-product-image-wrap,
                .coupon-product-image-placeholder {
                    display: flex !important;
                    align-items: center !important;
                    justify-content: center !important;
                    width: 64px !important;
                    height: 64px !important;
                    min-width: 64px !important;
                    max-width: 64px !important;
                    overflow: hidden;
                    border-radius: 9px;
                    border: 1px solid #e5e7eb;
                    background: #f8f9fb;
                    box-sizing: border-box;
                }

                .coupon-product-image {
                    display: block !important;
                    width: 100% !important;
                    height: 100% !important;
                    min-width: 0 !important;
                    max-width: none !important;
                    object-fit: contain !important;
                    padding: 2px;
                    opacity: 1 !important;
                    visibility: visible !important;
                    cursor: zoom-in;
                }

                .coupon-product-image-placeholder {
                    color: #929baa;
                }

                .coupon-product-option > span {
                    display: block;
                    min-width: 0;
                    color: #344054;
                    font-weight: 600;
                    overflow-wrap: anywhere;
                }

                .coupon-product-option small {
                    color: #929baa;
                    white-space: nowrap;
                    justify-self: end;
                }

                .coupon-image-preview {
                    position: fixed;
                    inset: 0;
                    z-index: 2000;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 25px;
                    background: rgba(15, 23, 42, .82);
                    cursor: zoom-out;
                }

                .coupon-image-preview img {
                    display: block;
                    max-width: min(90vw, 850px);
                    max-height: 85vh;
                    object-fit: contain;
                    padding: 8px;
                    border-radius: 12px;
                    background: white;
                    cursor: default;
                }

                .coupon-image-preview-close {
                    position: absolute;
                    top: 18px;
                    right: 18px;
                    width: 38px;
                    height: 38px;
                    display: grid;
                    place-items: center;
                    border: 0;
                    border-radius: 9px;
                    background: white;
                    color: #172033;
                    cursor: pointer;
                }

                .coupon-form-footer {
                    display: flex;
                    justify-content: flex-end;
                    gap: 10px;
                    padding-top: 18px;
                    border-top: 1px solid #edf0f4;
                }

                .coupon-secondary-btn {
                    border: 1px solid #e2e7ed;
                    background: white;
                    color: #596579;
                    border-radius: 9px;
                    padding: 11px 17px;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .coupon-primary-btn:disabled {
                    opacity: .6;
                    cursor: not-allowed;
                }

                .coupon-loading {
                    text-align: center;
                    padding: 60px 15px;
                    color: #8993a4;
                    font-size: 13px;
                }

                @media (max-width: 1000px) {
                    .coupon-stats {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 600px) {
                    .coupon-heading h1 { font-size: 22px; }
                    .coupon-stats { gap: 10px; }
                    .coupon-stat { padding: 13px; gap: 9px; }
                    .coupon-stat-icon { width: 36px; height: 36px; }
                    .coupon-stat strong { font-size: 18px; }
                    .coupon-form-grid { grid-template-columns: 1fr; }
                    .coupon-field.full { grid-column: auto; }
                    .coupon-form { padding: 18px; }
                    .coupon-modal-header { padding: 18px; }
                    .coupon-toolbar { align-items: stretch; }
                    .coupon-search { width: 100%; }
                    .coupon-filter { width: 100%; }
                }
            `}</style>

            <div className="coupon-header">
                <div className="coupon-heading">
                    <h1>Coupon Management</h1>
                    <p>Create and manage promotional offers for MADY Basket customers.</p>
                </div>

                <button className="coupon-primary-btn" onClick={openCreateForm}>
                    <Plus size={17} />
                    Create Coupon
                </button>
            </div>

            {error && (
                <div className="coupon-alert error">
                    <AlertCircle size={17} />
                    {error}
                </div>
            )}

            {success && (
                <div className="coupon-alert success">
                    <CheckCircle2 size={17} />
                    {success}
                </div>
            )}

            <div className="coupon-stats">
                <div className="coupon-stat">
                    <div className="coupon-stat-icon"><TicketPercent size={21} /></div>
                    <div>
                        <small>Total Coupons</small>
                        <strong>{coupons.length}</strong>
                    </div>
                </div>

                <div className="coupon-stat">
                    <div className="coupon-stat-icon"><CheckCircle2 size={21} /></div>
                    <div>
                        <small>Active Coupons</small>
                        <strong>{activeCount}</strong>
                    </div>
                </div>

                <div className="coupon-stat">
                    <div className="coupon-stat-icon"><CalendarDays size={21} /></div>
                    <div>
                        <small>Expired Coupons</small>
                        <strong>{expiredCount}</strong>
                    </div>
                </div>

                <div className="coupon-stat">
                    <div className="coupon-stat-icon"><TrendingUp size={21} /></div>
                    <div>
                        <small>Total Redemptions</small>
                        <strong>{totalUsage}</strong>
                    </div>
                </div>
            </div>

            <div className="coupon-toolbar">
                <div className="coupon-search">
                    <Search size={17} />
                    <input
                        type="text"
                        placeholder="Search coupon code or description..."
                        value={search}
                        onChange={e => setSearch(e.target.value)}
                    />
                </div>

                <select
                    className="coupon-filter"
                    value={filter}
                    onChange={e => setFilter(e.target.value)}
                >
                    <option value="ALL">All Coupons</option>
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                    <option value="EXPIRED">Expired</option>
                </select>

                <button
                    className="coupon-secondary-btn"
                    onClick={loadData}
                    title="Refresh coupons"
                >
                    <RefreshCw size={15} />
                </button>
            </div>

            <div className="coupon-table-wrap">
                {loading ? (
                    <div className="coupon-loading">Loading coupons...</div>
                ) : filteredCoupons.length === 0 ? (
                    <div className="coupon-empty">
                        <TicketPercent size={35} />
                        <h3>No coupons found</h3>
                        <p>Create your first promotional coupon to get started.</p>
                    </div>
                ) : (
                    <table className="coupon-table">
                        <thead>
                            <tr>
                                <th>Coupon</th>
                                <th>Discount</th>
                                <th>Usage</th>
                                <th>Valid Until</th>
                                <th>Status</th>
                                <th>Actions</th>
                            </tr>
                        </thead>

                        <tbody>
                            {filteredCoupons.map(coupon => {
                                const status = getStatus(coupon);

                                return (
                                    <tr key={coupon.id}>
                                        <td>
                                            <div className="coupon-code">{coupon.code}</div>
                                            <span className="coupon-description">
                                                {coupon.description || 'No description'}
                                            </span>
                                        </td>

                                        <td>
                                            <strong>
                                                {coupon.discountType === 'PERCENTAGE'
                                                    ? `${coupon.discountValue}%`
                                                    : `₹${coupon.discountValue}`}
                                            </strong>
                                            {coupon.firstOrderOnly && (
                                                <span className="coupon-description">
                                                    First order only
                                                </span>
                                            )}
                                        </td>

                                        <td>
                                            {coupon.usageCount || 0}
                                            {' / '}
                                            {coupon.usageLimit ?? '∞'}
                                        </td>

                                        <td>{formatDate(coupon.expiryDate)}</td>

                                        <td>
                                            <span className={`coupon-status ${status}`}>
                                                {status}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="coupon-actions">
                                                <button
                                                    className="coupon-action"
                                                    title="Edit coupon"
                                                    onClick={() => openEditForm(coupon)}
                                                >
                                                    <Edit size={15} />
                                                </button>

                                                {coupon.active && (
                                                    <button
                                                        className="coupon-action"
                                                        title="Deactivate coupon"
                                                        onClick={() => deactivateCoupon(coupon)}
                                                    >
                                                        <Power size={15} />
                                                    </button>
                                                )}

                                                <button
                                                    className="coupon-action delete"
                                                    title="Delete coupon"
                                                    onClick={() => deleteCoupon(coupon)}
                                                >
                                                    <Trash2 size={15} />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                );
                            })}
                        </tbody>
                    </table>
                )}
            </div>

            {showForm && (
                <div
                    className="coupon-modal-backdrop"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget && !saving) {
                            setShowForm(false);
                        }
                    }}
                >
                    <div className="coupon-modal">
                        <div className="coupon-modal-header">
                            <div>
                                <h2>{editingId ? 'Edit Coupon' : 'Create New Coupon'}</h2>
                                <p>Configure your promotional offer.</p>
                            </div>

                            <button
                                className="coupon-close"
                                onClick={() => setShowForm(false)}
                                disabled={saving}
                            >
                                <X size={19} />
                            </button>
                        </div>

                        <form className="coupon-form" onSubmit={handleSubmit}>
                            <div className="coupon-form-section">
                                <h3>Basic Information</h3>

                                <div className="coupon-form-grid">
                                    <div className="coupon-field">
                                        <label>Coupon Code *</label>
                                        <input
                                            type="text"
                                            placeholder="e.g. WELCOME15"
                                            value={form.code}
                                            onChange={e => updateField(
                                                'code',
                                                e.target.value.toUpperCase()
                                            )}
                                            required
                                        />
                                    </div>

                                    <div className="coupon-field">
                                        <label>Discount Type *</label>
                                        <select
                                            value={form.discountType}
                                            onChange={e => updateField(
                                                'discountType',
                                                e.target.value
                                            )}
                                        >
                                            <option value="PERCENTAGE">Percentage (%)</option>
                                            <option value="FLAT">Flat Amount (₹)</option>
                                        </select>
                                    </div>

                                    <div className="coupon-field">
                                        <label>Discount Value *</label>
                                        <input
                                            type="number"
                                            min="0.01"
                                            step="0.01"
                                            placeholder="Enter discount"
                                            value={form.discountValue}
                                            onChange={e => updateField(
                                                'discountValue',
                                                e.target.value
                                            )}
                                            required
                                        />
                                    </div>

                                    <div className="coupon-field">
                                        <label>Minimum Order Amount (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="Optional"
                                            value={form.minimumOrderAmount}
                                            onChange={e => updateField(
                                                'minimumOrderAmount',
                                                e.target.value
                                            )}
                                        />
                                    </div>

                                    <div className="coupon-field">
                                        <label>Maximum Discount (₹)</label>
                                        <input
                                            type="number"
                                            min="0"
                                            step="0.01"
                                            placeholder="Optional"
                                            value={form.maximumDiscountAmount}
                                            onChange={e => updateField(
                                                'maximumDiscountAmount',
                                                e.target.value
                                            )}
                                        />
                                    </div>

                                    <div className="coupon-field full">
                                        <label>Description</label>
                                        <textarea
                                            placeholder="Describe this coupon offer..."
                                            value={form.description}
                                            onChange={e => updateField(
                                                'description',
                                                e.target.value
                                            )}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="coupon-form-section">
                                <h3>Coupon Eligibility</h3>

                                <label className="coupon-checkbox">
                                    <input
                                        type="checkbox"
                                        checked={form.firstOrderOnly}
                                        onChange={e => {
                                            updateField('firstOrderOnly', e.target.checked);
                                            if (e.target.checked) {
                                                updateField('productIds', []);
                                            }
                                        }}
                                    />
                                    <span>
                                        <strong>First-order customer coupon</strong>
                                        <br />
                                        Apply this coupon to the entire cart for first-time customers.
                                    </span>
                                </label>

                                {!form.firstOrderOnly && (
                                    <div className="coupon-field" style={{ marginTop: 15 }}>
                                        <label>Select Eligible Products *</label>

                                        <div className="coupon-product-list">
                                            {products.length === 0 ? (
                                                <p style={{
                                                    padding: 12,
                                                    color: '#929baa',
                                                    fontSize: 12
                                                }}>
                                                    No products available. Check your admin products API.
                                                </p>
                                            ) : (
                                                products.map(product => {
                                                    const productName =
                                                        product.name || product.productName || 'Unnamed product';
                                                    const productImage = getProductImage(product);

                                                    return (
                                                        <label
                                                            className="coupon-product-option"
                                                            key={product.id}
                                                            data-product-id={product.id}
                                                        >
                                                            <input
                                                                type="checkbox"
                                                                checked={form.productIds.includes(
                                                                    Number(product.id)
                                                                )}
                                                                onChange={() => handleProductSelection(
                                                                    product.id
                                                                )}
                                                            />

                                                            <ProductThumbnail
                                                                imageUrl={productImage}
                                                                productName={productName}
                                                                onPreview={setPreviewImage}
                                                            />

                                                            <span>
                                                                {productName}
                                                            </span>

                                                            <small>
                                                                ₹{product.price ?? 0}
                                                            </small>
                                                        </label>
                                                    );
                                                })
                                            )}
                                        </div>

                                        <small style={{ color: '#929baa' }}>
                                            {form.productIds.length} product(s) selected
                                        </small>
                                    </div>
                                )}
                            </div>

                            <div className="coupon-form-section">
                                <h3>Usage Limits</h3>

                                <div className="coupon-form-grid">
                                    <div className="coupon-field">
                                        <label>Total Usage Limit</label>
                                        <input
                                            type="number"
                                            min="1"
                                            placeholder="Unlimited"
                                            value={form.usageLimit}
                                            onChange={e => updateField(
                                                'usageLimit',
                                                e.target.value
                                            )}
                                        />
                                    </div>

                                    <div className="coupon-field">
                                        <label>Per Customer Usage Limit</label>
                                        <input
                                            type="number"
                                            min="1"
                                            placeholder="e.g. 1"
                                            value={form.perUserUsageLimit}
                                            onChange={e => updateField(
                                                'perUserUsageLimit',
                                                e.target.value
                                            )}
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="coupon-form-section">
                                <h3>Validity Period</h3>

                                <div className="coupon-form-grid">
                                    <div className="coupon-field">
                                        <label>Start Date</label>
                                        <input
                                            type="datetime-local"
                                            value={form.startDate}
                                            onChange={e => updateField(
                                                'startDate',
                                                e.target.value
                                            )}
                                        />
                                    </div>

                                    <div className="coupon-field">
                                        <label>Expiry Date</label>
                                        <input
                                            type="datetime-local"
                                            value={form.expiryDate}
                                            onChange={e => updateField(
                                                'expiryDate',
                                                e.target.value
                                            )}
                                        />
                                    </div>
                                </div>
                            </div>

                            {editingId && (
                                <div className="coupon-form-section">
                                    <label className="coupon-checkbox">
                                        <input
                                            type="checkbox"
                                            checked={form.active}
                                            onChange={e => updateField(
                                                'active',
                                                e.target.checked
                                            )}
                                        />
                                        <span>
                                            <strong>Coupon active</strong>
                                            <br />
                                            Allow customers to use this coupon.
                                        </span>
                                    </label>
                                </div>
                            )}

                            {error && (
                                <div className="coupon-alert error">
                                    <AlertCircle size={16} />
                                    {error}
                                </div>
                            )}

                            <div className="coupon-form-footer">
                                <button
                                    type="button"
                                    className="coupon-secondary-btn"
                                    onClick={() => setShowForm(false)}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="coupon-primary-btn"
                                    disabled={saving}
                                >
                                    {saving
                                        ? 'Saving...'
                                        : editingId
                                            ? 'Update Coupon'
                                            : 'Create Coupon'}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {previewImage && (
                <div
                    className="coupon-image-preview"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Product image preview"
                    onClick={() => setPreviewImage(null)}
                >
                    <button
                        type="button"
                        className="coupon-image-preview-close"
                        aria-label="Close image preview"
                        onClick={() => setPreviewImage(null)}
                    >
                        <X size={20} />
                    </button>

                    <img
                        src={previewImage}
                        alt="Product preview"
                        onClick={event => event.stopPropagation()}
                    />
                </div>
            )}
        </div>
    );
}

export default AdminCoupons;
