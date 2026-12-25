import { useEffect, useMemo, useState } from 'react';
import {
    Package,
    Boxes,
    AlertTriangle,
    XCircle,
    RefreshCw,
    Search,
    Plus,
    Minus,
    History,
    ArrowDown,
    ArrowUp,
    X
} from 'lucide-react';

import api from '../../services/api';

const LOW_STOCK_LIMIT = 10;

function AdminInventory() {
    const [overview, setOverview] = useState({
        totalProducts: 0,
        totalStock: 0,
        lowStockProducts: 0,
        outOfStockProducts: 0
    });

    const [products, setProducts] = useState([]);
    const [movements, setMovements] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    const [search, setSearch] = useState('');
    const [filter, setFilter] = useState('ALL');
    const [activeTab, setActiveTab] = useState('STOCK');

    const [selectedProduct, setSelectedProduct] = useState(null);
    const [selectedVariant, setSelectedVariant] = useState(null);

    const [quantity, setQuantity] = useState('');
    const [adjustmentType, setAdjustmentType] = useState('ADD');
    const [reason, setReason] = useState('');

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');

    const fetchInventory = async () => {
        try {
            setLoading(true);
            setError('');

            const [overviewResponse, productsResponse, movementsResponse] =
                await Promise.all([
                    api.get('/admin/inventory/overview'),
                    api.get('/admin/inventory/products'),
                    api.get('/admin/inventory/movements')
                ]);

            setOverview(overviewResponse.data);
            setProducts(productsResponse.data);
            setMovements(movementsResponse.data);

        } catch (err) {
            console.error('Inventory loading error:', err);

            setError(
                err.response?.data?.message ||
                'Unable to load inventory information.'
            );
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchInventory();
    }, []);

    const filteredProducts = useMemo(() => {
        return products.filter(product => {
            const searchText = search.toLowerCase();

            const matchesSearch =
                product.name?.toLowerCase().includes(searchText) ||
                product.sku?.toLowerCase().includes(searchText);

            const stock = Number(product.stockQuantity || 0);

            const matchesFilter =
                filter === 'ALL' ||
                (filter === 'LOW' &&
                    stock > 0 &&
                    stock <= LOW_STOCK_LIMIT) ||
                (filter === 'OUT' && stock === 0) ||
                (filter === 'AVAILABLE' && stock > LOW_STOCK_LIMIT);

            return matchesSearch && matchesFilter;
        });
    }, [products, search, filter]);

    const openAdjustment = (product, variant = null) => {
        setSelectedProduct(product);
        setSelectedVariant(variant);
        setQuantity('');
        setReason('');
        setAdjustmentType('ADD');
        setMessage('');
        setError('');
    };

    const closeAdjustment = () => {
        if (saving) return;

        setSelectedProduct(null);
        setSelectedVariant(null);
    };

    const handleAdjustment = async (event) => {
        event.preventDefault();

        const amount = Number(quantity);

        if (!Number.isInteger(amount) || amount <= 0) {
            setError('Enter a valid quantity greater than zero.');
            return;
        }

        if (!reason.trim()) {
            setError('Please enter a reason for this adjustment.');
            return;
        }

        const quantityChange =
            adjustmentType === 'ADD' ? amount : -amount;

        const currentStock = selectedVariant
            ? Number(selectedVariant.stockQuantity || 0)
            : Number(selectedProduct.stockQuantity || 0);

        if (currentStock + quantityChange < 0) {
            setError('The adjustment cannot make stock negative.');
            return;
        }

        try {
            setSaving(true);
            setError('');

            await api.post('/admin/inventory/adjust', {
                productId: selectedProduct.id,
                variantId: selectedVariant?.id ?? null,
                quantityChange,
                reason: reason.trim()
            });

            setMessage('Inventory updated successfully.');

            setSelectedProduct(null);
            setSelectedVariant(null);

            await fetchInventory();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update stock.'
            );
        } finally {
            setSaving(false);
        }
    };

    const stockStatus = (stock) => {
        if (stock === 0) {
            return <span className="inventory-status out">Out of stock</span>;
        }

        if (stock <= LOW_STOCK_LIMIT) {
            return <span className="inventory-status low">Low stock</span>;
        }

        return <span className="inventory-status available">In stock</span>;
    };

    const formatDate = (date) => {
        if (!date) return '—';

        return new Date(date).toLocaleString('en-IN', {
            dateStyle: 'medium',
            timeStyle: 'short'
        });
    };

    return (
        <div className="inventory-page">

            <div className="inventory-heading">
                <div>
                    <span className="inventory-eyebrow">
                        INVENTORY CONTROL
                    </span>

                    <h1>Inventory Management</h1>

                    <p>
                        Monitor stock levels and manage product quantities.
                    </p>
                </div>

                <button
                    className="inventory-refresh"
                    onClick={fetchInventory}
                    disabled={loading}
                >
                    <RefreshCw size={17} />
                    Refresh
                </button>
            </div>

            {message && (
                <div className="inventory-message success">
                    {message}
                    <button onClick={() => setMessage('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            {error && !selectedProduct && (
                <div className="inventory-message error">
                    {error}
                    <button onClick={() => setError('')}>
                        <X size={16} />
                    </button>
                </div>
            )}

            <div className="inventory-summary">

                <div className="inventory-stat">
                    <div className="inventory-stat-icon purple">
                        <Package size={22} />
                    </div>
                    <div>
                        <span>Total products</span>
                        <strong>{overview.totalProducts}</strong>
                    </div>
                </div>

                <div className="inventory-stat">
                    <div className="inventory-stat-icon blue">
                        <Boxes size={22} />
                    </div>
                    <div>
                        <span>Total stock units</span>
                        <strong>{overview.totalStock}</strong>
                    </div>
                </div>

                <div className="inventory-stat">
                    <div className="inventory-stat-icon orange">
                        <AlertTriangle size={22} />
                    </div>
                    <div>
                        <span>Low-stock products</span>
                        <strong>{overview.lowStockProducts}</strong>
                    </div>
                </div>

                <div className="inventory-stat">
                    <div className="inventory-stat-icon red">
                        <XCircle size={22} />
                    </div>
                    <div>
                        <span>Out-of-stock products</span>
                        <strong>{overview.outOfStockProducts}</strong>
                    </div>
                </div>

            </div>

            <div className="inventory-tabs">
                <button
                    className={activeTab === 'STOCK' ? 'active' : ''}
                    onClick={() => setActiveTab('STOCK')}
                >
                    <Package size={17} />
                    Stock Overview
                </button>

                <button
                    className={activeTab === 'HISTORY' ? 'active' : ''}
                    onClick={() => setActiveTab('HISTORY')}
                >
                    <History size={17} />
                    Movement History
                </button>
            </div>

            {activeTab === 'STOCK' && (
                <section className="inventory-panel">

                    <div className="inventory-toolbar">
                        <div className="inventory-search">
                            <Search size={18} />
                            <input
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                                placeholder="Search product name or SKU..."
                            />
                        </div>

                        <select
                            value={filter}
                            onChange={e => setFilter(e.target.value)}
                        >
                            <option value="ALL">All stock levels</option>
                            <option value="AVAILABLE">In stock</option>
                            <option value="LOW">Low stock</option>
                            <option value="OUT">Out of stock</option>
                        </select>
                    </div>

                    {loading ? (
                        <div className="inventory-empty">
                            Loading inventory...
                        </div>
                    ) : filteredProducts.length === 0 ? (
                        <div className="inventory-empty">
                            No products found.
                        </div>
                    ) : (
                        <div className="inventory-table-wrap">
                            <table className="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Product</th>
                                        <th>SKU</th>
                                        <th>Total stock</th>
                                        <th>Status</th>
                                        <th>Stock management</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {filteredProducts.map(product => (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="inventory-product">
                                                    {product.imageUrl ? (
                                                        <img
                                                            src={product.imageUrl}
                                                            alt={product.name}
                                                        />
                                                    ) : (
                                                        <div className="inventory-placeholder">
                                                            <Package size={20} />
                                                        </div>
                                                    )}

                                                    <strong>{product.name}</strong>
                                                </div>
                                            </td>

                                            <td>{product.sku}</td>

                                            <td>
                                                <strong>
                                                    {product.stockQuantity}
                                                </strong>
                                            </td>

                                            <td>
                                                {stockStatus(
                                                    Number(product.stockQuantity || 0)
                                                )}
                                            </td>

                                            <td>
                                                {product.variants?.length > 0 ? (
                                                    <span className="variant-hint">
                                                        Manage by size below
                                                    </span>
                                                ) : (
                                                    <button
                                                        className="inventory-adjust-btn"
                                                        onClick={() =>
                                                            openAdjustment(product)
                                                        }
                                                    >
                                                        <Plus size={15} />
                                                        Adjust stock
                                                    </button>
                                                )}
                                            </td>
                                        </tr>
                                    ))}

                                    {filteredProducts
                                        .filter(p => p.variants?.length > 0)
                                        .map(product => (
                                            <tr
                                                className="variant-row"
                                                key={`variants-${product.id}`}
                                            >
                                                <td colSpan="5">
                                                    <div className="variant-stock-list">
                                                        <strong>
                                                            {product.name} — Size stock
                                                        </strong>

                                                        <div>
                                                            {product.variants.map(variant => (
                                                                <div
                                                                    className="variant-stock-item"
                                                                    key={variant.id}
                                                                >
                                                                    <span>
                                                                        Size {variant.size}
                                                                    </span>

                                                                    <strong>
                                                                        {variant.stockQuantity} units
                                                                    </strong>

                                                                    {stockStatus(
                                                                        Number(variant.stockQuantity || 0)
                                                                    )}

                                                                    <button
                                                                        className="inventory-adjust-btn"
                                                                        onClick={() =>
                                                                            openAdjustment(
                                                                                product,
                                                                                variant
                                                                            )
                                                                        }
                                                                    >
                                                                        Adjust
                                                                    </button>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {activeTab === 'HISTORY' && (
                <section className="inventory-panel">
                    <div className="inventory-history-heading">
                        <h2>Stock movement history</h2>
                        <span>{movements.length} records</span>
                    </div>

                    {loading ? (
                        <div className="inventory-empty">
                            Loading movement history...
                        </div>
                    ) : movements.length === 0 ? (
                        <div className="inventory-empty">
                            No inventory movements recorded yet.
                        </div>
                    ) : (
                        <div className="inventory-table-wrap">
                            <table className="inventory-table">
                                <thead>
                                    <tr>
                                        <th>Date</th>
                                        <th>Product</th>
                                        <th>Movement</th>
                                        <th>Change</th>
                                        <th>Previous</th>
                                        <th>New stock</th>
                                        <th>Reason</th>
                                    </tr>
                                </thead>

                                <tbody>
                                    {movements.map(movement => (
                                        <tr key={movement.id}>
                                            <td>{formatDate(movement.createdAt)}</td>

                                            <td>
                                                <strong>{movement.productName}</strong>
                                                {movement.size && (
                                                    <small className="history-size">
                                                        Size: {movement.size}
                                                    </small>
                                                )}
                                            </td>

                                            <td>{movement.movementType}</td>

                                            <td>
                                                <span className={
                                                    movement.quantityChange > 0
                                                        ? 'movement-positive'
                                                        : 'movement-negative'
                                                }>
                                                    {movement.quantityChange > 0
                                                        ? <ArrowUp size={14} />
                                                        : <ArrowDown size={14} />}
                                                    {movement.quantityChange > 0 ? '+' : ''}
                                                    {movement.quantityChange}
                                                </span>
                                            </td>

                                            <td>{movement.previousStock}</td>
                                            <td>{movement.newStock}</td>
                                            <td>{movement.reason || '—'}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    )}
                </section>
            )}

            {selectedProduct && (
                <div
                    className="inventory-modal-overlay"
                    onMouseDown={e => {
                        if (e.target === e.currentTarget) {
                            closeAdjustment();
                        }
                    }}
                >
                    <form
                        className="inventory-modal"
                        onSubmit={handleAdjustment}
                    >
                        <div className="inventory-modal-heading">
                            <div>
                                <span>STOCK ADJUSTMENT</span>
                                <h2>{selectedProduct.name}</h2>
                                {selectedVariant && (
                                    <p>Size: {selectedVariant.size}</p>
                                )}
                            </div>

                            <button
                                type="button"
                                onClick={closeAdjustment}
                            >
                                <X size={20} />
                            </button>
                        </div>

                        <div className="inventory-current-stock">
                            <span>Current stock</span>
                            <strong>
                                {selectedVariant
                                    ? selectedVariant.stockQuantity
                                    : selectedProduct.stockQuantity}
                            </strong>
                        </div>

                        <label>Adjustment type</label>

                        <div className="inventory-adjustment-options">
                            <button
                                type="button"
                                className={adjustmentType === 'ADD' ? 'active add' : ''}
                                onClick={() => setAdjustmentType('ADD')}
                            >
                                <Plus size={17} />
                                Add stock
                            </button>

                            <button
                                type="button"
                                className={adjustmentType === 'REMOVE' ? 'active remove' : ''}
                                onClick={() => setAdjustmentType('REMOVE')}
                            >
                                <Minus size={17} />
                                Remove stock
                            </button>
                        </div>

                        <label htmlFor="inventory-quantity">
                            Quantity
                        </label>

                        <input
                            id="inventory-quantity"
                            type="number"
                            min="1"
                            step="1"
                            required
                            value={quantity}
                            onChange={e => setQuantity(e.target.value)}
                            placeholder="Enter quantity"
                        />

                        <label htmlFor="inventory-reason">
                            Reason
                        </label>

                        <textarea
                            id="inventory-reason"
                            required
                            value={reason}
                            onChange={e => setReason(e.target.value)}
                            placeholder="Example: New stock received from supplier"
                        />

                        {error && (
                            <div className="inventory-modal-error">
                                {error}
                            </div>
                        )}

                        <div className="inventory-modal-actions">
                            <button
                                type="button"
                                className="inventory-cancel-btn"
                                onClick={closeAdjustment}
                                disabled={saving}
                            >
                                Cancel
                            </button>

                            <button
                                type="submit"
                                className="inventory-save-btn"
                                disabled={saving}
                            >
                                {saving ? 'Saving...' : 'Update stock'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <style>{`
                .inventory-page {
                    color: #172033;
                    width: 100%;
                }

                .inventory-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    gap: 20px;
                    margin-bottom: 28px;
                }

                .inventory-eyebrow {
                    color: #16843e;
                    font-size: 10px;
                    font-weight: 800;
                    letter-spacing: 1.5px;
                }

                .inventory-heading h1 {
                    margin: 7px 0;
                    font-size: 27px;
                    font-weight: 800;
                }

                .inventory-heading p {
                    color: #7b8493;
                    margin: 0;
                    font-size: 13px;
                }

                .inventory-refresh,
                .inventory-adjust-btn {
                    display: inline-flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    border: 1px solid #dfe7e1;
                    background: white;
                    color: #16843e;
                    border-radius: 8px;
                    padding: 10px 13px;
                    font-weight: 700;
                    font-size: 12px;
                    cursor: pointer;
                }

                .inventory-summary {
                    display: grid;
                    grid-template-columns: repeat(4, minmax(0, 1fr));
                    gap: 15px;
                    margin-bottom: 25px;
                }

                .inventory-stat {
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 13px;
                    padding: 20px;
                    display: flex;
                    align-items: center;
                    gap: 14px;
                }

                .inventory-stat-icon {
                    width: 45px;
                    height: 45px;
                    display: grid;
                    place-items: center;
                    border-radius: 12px;
                    flex-shrink: 0;
                }

                .inventory-stat-icon.purple {
                    color: #7652c7;
                    background: #f0eaff;
                }

                .inventory-stat-icon.blue {
                    color: #2879c7;
                    background: #e9f3ff;
                }

                .inventory-stat-icon.orange {
                    color: #d58224;
                    background: #fff4e5;
                }

                .inventory-stat-icon.red {
                    color: #d34a4a;
                    background: #fff0f0;
                }

                .inventory-stat span {
                    display: block;
                    color: #7b8493;
                    font-size: 11px;
                    margin-bottom: 6px;
                }

                .inventory-stat strong {
                    font-size: 23px;
                    font-weight: 800;
                }

                .inventory-tabs {
                    display: flex;
                    gap: 8px;
                    border-bottom: 1px solid #e5eaf0;
                    margin-bottom: 18px;
                }

                .inventory-tabs button {
                    display: flex;
                    align-items: center;
                    gap: 8px;
                    border: 0;
                    background: transparent;
                    color: #7b8493;
                    padding: 13px 15px;
                    cursor: pointer;
                    font-size: 13px;
                    font-weight: 700;
                    border-bottom: 2px solid transparent;
                }

                .inventory-tabs button.active {
                    color: #16843e;
                    border-bottom-color: #16843e;
                }

                .inventory-panel {
                    background: white;
                    border: 1px solid #e9edf3;
                    border-radius: 13px;
                    overflow: hidden;
                }

                .inventory-toolbar {
                    display: flex;
                    justify-content: space-between;
                    gap: 14px;
                    padding: 17px;
                    border-bottom: 1px solid #edf0f4;
                }

                .inventory-search {
                    display: flex;
                    align-items: center;
                    gap: 9px;
                    border: 1px solid #e3e8ee;
                    border-radius: 8px;
                    padding: 0 12px;
                    color: #8b95a5;
                    flex: 1;
                    max-width: 420px;
                }

                .inventory-search input {
                    border: 0;
                    outline: none;
                    width: 100%;
                    padding: 11px 0;
                    font-size: 12px;
                }

                .inventory-toolbar select {
                    border: 1px solid #e3e8ee;
                    border-radius: 8px;
                    padding: 0 12px;
                    color: #485366;
                    background: white;
                    font-size: 12px;
                }

                .inventory-table-wrap {
                    width: 100%;
                    overflow-x: auto;
                }

                .inventory-table {
                    width: 100%;
                    border-collapse: collapse;
                    min-width: 760px;
                }

                .inventory-table th {
                    text-align: left;
                    padding: 14px 17px;
                    background: #fafbfd;
                    color: #8993a2;
                    font-size: 10px;
                    letter-spacing: .5px;
                    text-transform: uppercase;
                    white-space: nowrap;
                }

                .inventory-table td {
                    padding: 15px 17px;
                    border-top: 1px solid #f0f2f5;
                    color: #596477;
                    font-size: 12px;
                    vertical-align: middle;
                }

                .inventory-product {
                    display: flex;
                    align-items: center;
                    gap: 11px;
                    min-width: 190px;
                }

                .inventory-product img,
                .inventory-placeholder {
                    width: 43px;
                    height: 43px;
                    border-radius: 8px;
                    object-fit: cover;
                    background: #f1f4f7;
                }

                .inventory-placeholder {
                    display: grid;
                    place-items: center;
                    color: #98a1af;
                }

                .inventory-product strong {
                    color: #273247;
                    font-size: 12px;
                }

                .inventory-status {
                    display: inline-block;
                    border-radius: 20px;
                    padding: 5px 9px;
                    font-size: 10px;
                    font-weight: 700;
                    white-space: nowrap;
                }

                .inventory-status.available {
                    color: #16843e;
                    background: #eaf7ed;
                }

                .inventory-status.low {
                    color: #b8751b;
                    background: #fff4e5;
                }

                .inventory-status.out {
                    color: #d33d3d;
                    background: #fff0f0;
                }

                .variant-row td {
                    background: #fafcfa;
                }

                .variant-stock-list > strong {
                    display: block;
                    margin-bottom: 12px;
                    color: #344054;
                }

                .variant-stock-list > div {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 9px;
                }

                .variant-stock-item {
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    padding: 9px;
                    border: 1px solid #e8edf0;
                    border-radius: 9px;
                    background: white;
                }

                .variant-stock-item span {
                    color: #596477;
                    font-size: 11px;
                }

                .variant-stock-item strong {
                    font-size: 11px;
                    color: #273247;
                }

                .variant-stock-item .inventory-adjust-btn {
                    padding: 6px 9px;
                }

                .variant-hint {
                    color: #8b95a5;
                    font-size: 11px;
                }

                .inventory-empty {
                    text-align: center;
                    padding: 45px 15px;
                    color: #8b95a5;
                    font-size: 13px;
                }

                .inventory-history-heading {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 18px;
                }

                .inventory-history-heading h2 {
                    font-size: 15px;
                    margin: 0;
                }

                .inventory-history-heading span {
                    color: #8b95a5;
                    font-size: 11px;
                }

                .movement-positive,
                .movement-negative {
                    display: inline-flex;
                    align-items: center;
                    gap: 3px;
                    font-weight: 800;
                }

                .movement-positive {
                    color: #16843e;
                }

                .movement-negative {
                    color: #d33d3d;
                }

                .history-size {
                    display: block;
                    margin-top: 4px;
                    color: #8b95a5;
                }

                .inventory-message {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    border-radius: 9px;
                    padding: 12px 15px;
                    margin-bottom: 16px;
                    font-size: 12px;
                }

                .inventory-message.success {
                    color: #16843e;
                    background: #eaf7ed;
                }

                .inventory-message.error {
                    color: #c73535;
                    background: #fff0f0;
                }

                .inventory-message button {
                    border: 0;
                    background: transparent;
                    color: inherit;
                    cursor: pointer;
                }

                .inventory-modal-overlay {
                    position: fixed;
                    inset: 0;
                    z-index: 500;
                    display: grid;
                    place-items: center;
                    padding: 15px;
                    background: rgba(15, 23, 42, .48);
                }

                .inventory-modal {
                    width: 100%;
                    max-width: 440px;
                    background: white;
                    border-radius: 15px;
                    padding: 23px;
                    box-shadow: 0 20px 70px rgba(0,0,0,.18);
                }

                .inventory-modal-heading {
                    display: flex;
                    justify-content: space-between;
                    align-items: flex-start;
                    margin-bottom: 20px;
                }

                .inventory-modal-heading span {
                    color: #16843e;
                    font-size: 9px;
                    font-weight: 800;
                    letter-spacing: 1px;
                }

                .inventory-modal-heading h2 {
                    font-size: 19px;
                    margin: 6px 0;
                }

                .inventory-modal-heading p {
                    margin: 0;
                    color: #7b8493;
                    font-size: 12px;
                }

                .inventory-modal-heading button {
                    border: 0;
                    background: #f3f5f7;
                    border-radius: 8px;
                    padding: 7px;
                    cursor: pointer;
                }

                .inventory-current-stock {
                    display: flex;
                    justify-content: space-between;
                    align-items: center;
                    background: #f6f9f7;
                    padding: 13px;
                    border-radius: 9px;
                    margin-bottom: 19px;
                }

                .inventory-current-stock span {
                    color: #7b8493;
                    font-size: 12px;
                }

                .inventory-current-stock strong {
                    font-size: 20px;
                }

                .inventory-modal label {
                    display: block;
                    font-size: 11px;
                    font-weight: 700;
                    margin: 14px 0 7px;
                    color: #485366;
                }

                .inventory-adjustment-options {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 9px;
                }

                .inventory-adjustment-options button {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    gap: 7px;
                    padding: 11px;
                    background: white;
                    border: 1px solid #e3e8ee;
                    border-radius: 8px;
                    color: #687386;
                    cursor: pointer;
                    font-size: 12px;
                    font-weight: 700;
                }

                .inventory-adjustment-options button.active.add {
                    color: #16843e;
                    background: #eaf7ed;
                    border-color: #a8d9b6;
                }

                .inventory-adjustment-options button.active.remove {
                    color: #c73535;
                    background: #fff0f0;
                    border-color: #f1b6b6;
                }

                .inventory-modal input,
                .inventory-modal textarea {
                    width: 100%;
                    border: 1px solid #dfe5eb;
                    border-radius: 8px;
                    padding: 11px;
                    outline: none;
                    font-size: 12px;
                    font-family: inherit;
                }

                .inventory-modal textarea {
                    min-height: 75px;
                    resize: vertical;
                }

                .inventory-modal input:focus,
                .inventory-modal textarea:focus {
                    border-color: #16843e;
                }

                .inventory-modal-error {
                    color: #c73535;
                    background: #fff0f0;
                    border-radius: 7px;
                    padding: 9px;
                    font-size: 11px;
                    margin-top: 12px;
                }

                .inventory-modal-actions {
                    display: flex;
                    justify-content: flex-end;
                    gap: 9px;
                    margin-top: 20px;
                }

                .inventory-modal-actions button {
                    padding: 11px 16px;
                    border-radius: 8px;
                    font-size: 12px;
                    font-weight: 700;
                    cursor: pointer;
                }

                .inventory-cancel-btn {
                    background: white;
                    border: 1px solid #dfe5eb;
                    color: #687386;
                }

                .inventory-save-btn {
                    background: #16843e;
                    border: 1px solid #16843e;
                    color: white;
                }

                @media (max-width: 1050px) {
                    .inventory-summary {
                        grid-template-columns: repeat(2, minmax(0, 1fr));
                    }
                }

                @media (max-width: 600px) {
                    .inventory-heading {
                        align-items: flex-start;
                    }

                    .inventory-heading h1 {
                        font-size: 22px;
                    }

                    .inventory-summary {
                        grid-template-columns: 1fr 1fr;
                        gap: 9px;
                    }

                    .inventory-stat {
                        padding: 12px;
                        gap: 9px;
                    }

                    .inventory-stat-icon {
                        width: 36px;
                        height: 36px;
                    }

                    .inventory-stat strong {
                        font-size: 19px;
                    }

                    .inventory-stat span {
                        font-size: 10px;
                    }

                    .inventory-toolbar {
                        flex-direction: column;
                    }

                    .inventory-search {
                        max-width: none;
                    }

                    .inventory-toolbar select {
                        padding: 11px;
                    }
                }
            `}</style>
        </div>
    );
}

export default AdminInventory;