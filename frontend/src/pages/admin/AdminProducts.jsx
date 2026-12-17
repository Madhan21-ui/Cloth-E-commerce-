import { useEffect, useMemo, useRef, useState } from 'react';
import {
    Plus,
    Search,
    Package,
    Pencil,
    Trash2,
    X,
    Image as ImageIcon,
    RefreshCw,
    AlertCircle,
    CheckCircle,
    AlertTriangle,
    Filter,
    Star,
    Boxes,
    Eye,
    EyeOff,
    RotateCcw,
} from 'lucide-react';

import api from '../../services/api';

const MAX_IMAGES = 8;

const emptyForm = {
    name: '',
    slug: '',
    sku: '',
    shortDescription: '',
    description: '',
    price: '',
    compareAtPrice: '',
    stockQuantity: '',
    imageUrl: '', // only the "paste a URL" box; saved images live in galleryImages
    featured: false,
    mixMatchEligible: false,
    mixMatchGroup: '',
    department: '',
    menuGroup: '',
    categoryId: '',
};

function AdminProducts() {
    const [products, setProducts] = useState([]);
    const [deletedProducts, setDeletedProducts] = useState([]);
    const [activeView, setActiveView] = useState('active');
    const [categories, setCategories] = useState([]);

    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [updatingProductId, setUpdatingProductId] = useState(null);

    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('ALL');
    const [stockFilter, setStockFilter] = useState('ALL');
    const [statusFilter, setStatusFilter] = useState('ALL');

    const [modalOpen, setModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);
    const [form, setForm] = useState(emptyForm);
    const [variantRows, setVariantRows] = useState([]);

    // Image gallery state
    const [galleryImages, setGalleryImages] = useState([]); // saved URLs, first = main image
    const [selectedImageFiles, setSelectedImageFiles] = useState([]); // files waiting to upload
    const [imagePreviews, setImagePreviews] = useState([]);
    const [imageUploading, setImageUploading] = useState(false);
    const fileInputRef = useRef(null);

    const departmentOptions = ['Men', 'Women', 'Kids', 'Home'];

    const getImageSrc = (imageUrl) => {
        if (!imageUrl) return '';
        if (/^https?:\/\//i.test(imageUrl)) return imageUrl;

        const apiBaseUrl = api.defaults?.baseURL || 'http://localhost:8080/api/v1';
        const backendBaseUrl = apiBaseUrl.replace(/\/api\/v1\/?$/, '').replace(/\/$/, '');
        return `${backendBaseUrl}${imageUrl.startsWith('/') ? '' : '/'}${imageUrl}`;
    };

    useEffect(() => {
        if (selectedImageFiles.length === 0) {
            setImagePreviews([]);
            return undefined;
        }
        const urls = selectedImageFiles.map((file) => URL.createObjectURL(file));
        setImagePreviews(urls);
        return () => urls.forEach((url) => URL.revokeObjectURL(url));
    }, [selectedImageFiles]);

    const availableMenuGroups = useMemo(() => {
        if (!form.department) return [];

        return [...new Set(
            categories
                .filter((category) =>
                    category.department?.toLowerCase() === form.department.toLowerCase()
                )
                .map((category) => category.menuGroup)
                .filter(Boolean)
        )].sort((a, b) => a.localeCompare(b));
    }, [categories, form.department]);

    const availableFormCategories = useMemo(() => {
        if (!form.department || !form.menuGroup) return [];

        return categories.filter((category) =>
            category.department?.toLowerCase() === form.department.toLowerCase() &&
            category.menuGroup === form.menuGroup
        );
    }, [categories, form.department, form.menuGroup]);

    const [message, setMessage] = useState('');
    const [error, setError] = useState('');
    const [deleteProduct, setDeleteProduct] = useState(null);

    const [showFilters, setShowFilters] = useState(false);

    useEffect(() => {
        fetchProducts();
        fetchDeletedProducts();
        fetchCategories();
    }, []);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await api.get('/admin/products', {
                params: {
                    page: 0,
                    size: 100,
                    sortBy: 'createdAt',
                    sortDir: 'desc',
                },
            });

            const data = response.data;
            setProducts(Array.isArray(data) ? data : data.content || []);
        } catch (err) {
            console.error('Products loading error:', err);
            setError(
                err.response?.data?.message ||
                'Unable to load products. Please check your login and try again.'
            );
        } finally {
            setLoading(false);
        }
    };

    const fetchDeletedProducts = async () => {
        try {
            const response = await api.get('/admin/products/deleted', {
                params: {
                    page: 0,
                    size: 100,
                    sortBy: 'createdAt',
                    sortDir: 'desc',
                },
            });

            const data = response.data;
            setDeletedProducts(Array.isArray(data) ? data : data.content || []);
        } catch (err) {
            console.error('Deleted products loading error:', err);
            showError(
                err.response?.data?.message ||
                'Unable to load deleted products.'
            );
        }
    };

    const refreshProductLists = async () => {
        await Promise.all([fetchProducts(), fetchDeletedProducts()]);
    };

    const fetchCategories = async () => {
        try {
            const response = await api.get('/categories');
            const data = response.data;

            const categoryList = Array.isArray(data)
                ? data
                : data.content || [];

            setCategories(categoryList.filter((category) => category.active !== false));
        } catch (err) {
            console.error('Categories loading error:', err);
        }
    };

    const showMessage = (text) => {
        setMessage(text);
        setError('');

        window.setTimeout(() => {
            setMessage('');
        }, 3500);
    };

    const showError = (text) => {
        setError(text);
        setMessage('');
    };

    const createSlug = (value) => {
        return value
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
    };

    const handleFormChange = (event) => {
        const { name, value, type, checked } = event.target;

        setForm((previous) => ({
            ...previous,
            [name]: type === 'checkbox' ? checked : value,
            ...(name === 'name' && !editingProduct
                ? { slug: createSlug(value) }
                : {}),
        }));
    };

    const hasSizeVariants = ['men', 'women', 'kids'].includes(
        String(form.department || '').toLowerCase()
    );

    const suggestedSizes = {
        Men: ['28', '30', '32', '34', '36', 'S', 'M', 'L', 'XL', 'XXL'],
        Women: ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34'],
        Kids: ['2-3Y', '3-4Y', '4-5Y', '5-6Y', '6-7Y', '7-8Y', '8-9Y', '9-10Y'],
    };

    const handleVariantChange = (index, field, value) => {
        setVariantRows((previous) => previous.map((variant, rowIndex) =>
            rowIndex === index ? { ...variant, [field]: value } : variant
        ));
    };

    const addVariantRow = (size = '') => {
        setVariantRows((previous) => {
            if (size && previous.some((variant) =>
                variant.size.trim().toLowerCase() === size.toLowerCase()
            )) {
                showError(`Size ${size} has already been added.`);
                return previous;
            }
            return [...previous, { size, stockQuantity: '0' }];
        });
    };

    const removeVariantRow = (index) => {
        setVariantRows((previous) => previous.filter((_, rowIndex) => rowIndex !== index));
    };

    const totalVariantStock = variantRows.reduce(
        (total, variant) => total + Math.max(0, Number(variant.stockQuantity || 0)),
        0
    );

    const handleDepartmentChange = (event) => {
        const department = event.target.value;

        setForm((previous) => ({
            ...previous,
            department,
            menuGroup: '',
            categoryId: '',
        }));
        if (department === 'Home') setVariantRows([]);
    };

    const handleMenuGroupChange = (event) => {
        const menuGroup = event.target.value;

        setForm((previous) => ({
            ...previous,
            menuGroup,
            categoryId: '',
        }));
    };

    // ---------- Image gallery helpers ----------

    const resetImageState = () => {
        setGalleryImages([]);
        setSelectedImageFiles([]);
        setImagePreviews([]);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const handleImageFileChange = (event) => {
        const files = Array.from(event.target.files || []);
        if (files.length === 0) return;

        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        const invalid = files.find((f) => !allowedTypes.includes(f.type));
        if (invalid) {
            showError('Please select only JPG, PNG, or WEBP images.');
            event.target.value = '';
            return;
        }
        if (files.some((f) => f.size > 5 * 1024 * 1024)) {
            showError('Each image must be 5 MB or less.');
            event.target.value = '';
            return;
        }
        if (galleryImages.length + files.length > MAX_IMAGES) {
            showError(`You can add up to ${MAX_IMAGES} images per product.`);
            event.target.value = '';
            return;
        }

        setError('');
        setSelectedImageFiles(files);
    };

    const handleImageUpload = async () => {
        if (selectedImageFiles.length === 0) {
            showError('Please choose images from your computer first.');
            return;
        }

        setImageUploading(true);
        const uploadedUrls = [];

        try {
            for (const file of selectedImageFiles) {
                const uploadData = new FormData();
                uploadData.append('file', file);

                const response = await api.post('/admin/uploads/images', uploadData, {
                    transformRequest: [(data) => data],
                });
                uploadedUrls.push(response.data.imageUrl);
            }

            setGalleryImages((previous) => [...previous, ...uploadedUrls]);
            setSelectedImageFiles([]);
            setImagePreviews([]);
            if (fileInputRef.current) fileInputRef.current.value = '';
            showMessage(`${uploadedUrls.length} image(s) uploaded successfully!`);
        } catch (err) {
            console.error('Product image upload error:', err);
            // keep the ones that did upload
            if (uploadedUrls.length) {
                setGalleryImages((previous) => [...previous, ...uploadedUrls]);
            }
            showError(
                err.response?.data?.message ||
                err.message ||
                'Image upload failed. Please try again.'
            );
        } finally {
            setImageUploading(false);
        }
    };

    const handleAddImageUrl = () => {
        const url = form.imageUrl.trim();
        if (!url) return;

        if (galleryImages.includes(url)) {
            showError('This image has already been added.');
            return;
        }
        if (galleryImages.length >= MAX_IMAGES) {
            showError(`You can add up to ${MAX_IMAGES} images per product.`);
            return;
        }

        setError('');
        setGalleryImages((previous) => [...previous, url]);
        setForm((previous) => ({ ...previous, imageUrl: '' }));
    };

    const removeGalleryImage = (index) =>
        setGalleryImages((previous) => previous.filter((_, i) => i !== index));

    const makeMainImage = (index) =>
        setGalleryImages((previous) => {
            const next = [...previous];
            const [picked] = next.splice(index, 1);
            return [picked, ...next];
        });

    // ---------- Modal open / close ----------

    const openAddModal = () => {
        setEditingProduct(null);
        setForm(emptyForm);
        setVariantRows([]);
        resetImageState();
        setError('');
        setModalOpen(true);
    };

    const openEditModal = (product) => {
        setEditingProduct(product);
        setSelectedImageFiles([]);
        setImagePreviews([]);
        if (fileInputRef.current) fileInputRef.current.value = '';

        const selectedCategory = categories.find(
            (category) => String(category.id) === String(product.categoryId)
        );

        setForm({
            name: product.name || '',
            slug: product.slug || '',
            sku: product.sku || '',
            shortDescription: product.shortDescription || '',
            description: product.description || '',
            price: product.price ?? '',
            compareAtPrice: product.compareAtPrice ?? '',
            stockQuantity: product.stockQuantity ?? '',
            imageUrl: '', // now only the "paste a URL" box
            featured: Boolean(product.featured),
            mixMatchEligible: Boolean(product.mixMatchEligible),
            mixMatchGroup: product.mixMatchGroup || '',
            department: selectedCategory?.department || '',
            menuGroup: selectedCategory?.menuGroup || '',
            categoryId: product.categoryId?.toString() || '',
        });

        setGalleryImages(
            Array.isArray(product.imageUrls) && product.imageUrls.length > 0
                ? product.imageUrls
                : product.imageUrl
                    ? [product.imageUrl]
                    : []
        );

        setVariantRows(Array.isArray(product.variants)
            ? product.variants.map((variant) => ({
                size: variant.size || '',
                stockQuantity: String(variant.stockQuantity ?? 0),
            }))
            : []);

        setError('');
        setModalOpen(true);
    };

    const closeModal = () => {
        if (saving) return;

        setModalOpen(false);
        setEditingProduct(null);
        setForm(emptyForm);
        setVariantRows([]);
        resetImageState();
        setError('');
    };

    const validateForm = () => {
        if (!form.name.trim()) {
            showError('Please enter the product name.');
            return false;
        }

        if (!form.slug.trim()) {
            showError('Please enter the product slug.');
            return false;
        }

        if (!form.sku.trim()) {
            showError('Please enter the product SKU.');
            return false;
        }

        if (!form.price || Number(form.price) <= 0) {
            showError('Please enter a valid product price.');
            return false;
        }

        if (
            form.compareAtPrice !== '' &&
            Number(form.compareAtPrice) < 0
        ) {
            showError('Compare-at price cannot be negative.');
            return false;
        }

        if (!hasSizeVariants && (
            form.stockQuantity === '' ||
            Number(form.stockQuantity) < 0 ||
            !Number.isInteger(Number(form.stockQuantity))
        )) {
            showError('Please enter a valid stock quantity.');
            return false;
        }

        if (hasSizeVariants) {
            if (variantRows.length === 0) {
                showError('Please add at least one size and its stock quantity.');
                return false;
            }
            const enteredSizes = variantRows.map((variant) => variant.size.trim().toLowerCase());
            if (variantRows.some((variant) => !variant.size.trim())) {
                showError('Please enter a size for every variant.');
                return false;
            }
            if (new Set(enteredSizes).size !== enteredSizes.length) {
                showError('Each size can only be added once.');
                return false;
            }
            if (variantRows.some((variant) =>
                variant.stockQuantity === '' ||
                !Number.isInteger(Number(variant.stockQuantity)) ||
                Number(variant.stockQuantity) < 0
            )) {
                showError('Enter a valid non-negative stock quantity for every size.');
                return false;
            }
        }

        if (!form.department) {
            showError('Please select a department.');
            return false;
        }

        if (!form.menuGroup) {
            showError('Please select a category group.');
            return false;
        }

        if (!form.categoryId) {
            showError('Please select a product category.');
            return false;
        }

        if (form.mixMatchEligible && !['SHIRT', 'PANT'].includes(form.mixMatchGroup)) {
            showError('Please select SHIRT or PANT as the Mix & Match offer group.');
            return false;
        }

        return true;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();

        if (selectedImageFiles.length > 0) {
            showError('Please click Upload Images before saving the product.');
            return;
        }

        if (!validateForm()) return;

        // include a pasted URL the admin forgot to click "Add" on
        const pastedUrl = form.imageUrl.trim();
        const finalImages = pastedUrl && !galleryImages.includes(pastedUrl)
            ? [...galleryImages, pastedUrl]
            : galleryImages;

        if (finalImages.length > MAX_IMAGES) {
            showError(`You can add up to ${MAX_IMAGES} images per product.`);
            return;
        }

        const productData = {
            name: form.name.trim(),
            slug: form.slug.trim(),
            sku: form.sku.trim(),
            shortDescription: form.shortDescription.trim(),
            description: form.description.trim(),
            price: Number(form.price),
            compareAtPrice:
                form.compareAtPrice === ''
                    ? null
                    : Number(form.compareAtPrice),
            stockQuantity: hasSizeVariants ? totalVariantStock : Number(form.stockQuantity),
            variants: hasSizeVariants
                ? variantRows.map((variant) => ({
                    size: variant.size.trim(),
                    stockQuantity: Number(variant.stockQuantity),
                }))
                : [],
            imageUrl: finalImages[0] || '', // main image, keeps existing pages working
            imageUrls: finalImages, // full gallery
            featured: form.featured,
            mixMatchEligible: form.mixMatchEligible,
            mixMatchGroup: form.mixMatchEligible ? form.mixMatchGroup : null,
            categoryId: Number(form.categoryId),
        };

        try {
            setSaving(true);
            setError('');

            if (editingProduct) {
                await api.put(
                    `/admin/products/${editingProduct.id}`,
                    productData
                );

                showMessage('Product updated successfully!');
            } else {
                await api.post('/admin/products', productData);
                showMessage('Product added successfully!');
            }

            setModalOpen(false);
            setEditingProduct(null);
            setForm(emptyForm);
            setVariantRows([]);
            resetImageState();

            await fetchProducts();
        } catch (err) {
            console.error('Product save error:', err);

            showError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                'Unable to save product. Please check the entered details.'
            );
        } finally {
            setSaving(false);
        }
    };

    const handleToggleProductStatus = async (product) => {
        if (updatingProductId !== null) return;

        const newStatus = !product.active;

        try {
            setUpdatingProductId(product.id);
            setError('');
            setMessage('');

            const response = await api.patch(
                `/admin/products/${product.id}/status`,
                null,
                { params: { active: newStatus } }
            );

            const updatedProduct = response.data || { ...product, active: newStatus };

            setProducts((previousProducts) =>
                previousProducts.map((item) =>
                    item.id === product.id
                        ? { ...item, ...updatedProduct, active: newStatus }
                        : item
                )
            );

            showMessage(
                newStatus
                    ? 'Product enabled successfully!'
                    : 'Product disabled successfully!'
            );
        } catch (err) {
            console.error('Product status update error:', err);
            showError(
                err.response?.data?.message ||
                err.response?.data?.detail ||
                'Unable to update product status. Please try again.'
            );
        } finally {
            setUpdatingProductId(null);
        }
    };

    const handleDelete = async () => {
        if (!deleteProduct) return;

        try {
            await api.delete(`/admin/products/${deleteProduct.id}`);

            setDeleteProduct(null);
            showMessage('Product moved to Deleted Products.');

            await refreshProductLists();
        } catch (err) {
            console.error('Product delete error:', err);

            setDeleteProduct(null);

            showError(
                err.response?.data?.message ||
                'Unable to move this product to Deleted Products.'
            );
        }
    };

    const handleRestoreProduct = async (product) => {
        if (updatingProductId !== null) return;

        try {
            setUpdatingProductId(product.id);
            await api.patch(`/admin/products/${product.id}/restore`);
            showMessage(`${product.name} restored successfully.`);
            await refreshProductLists();
        } catch (err) {
            console.error('Product restore error:', err);
            showError(
                err.response?.data?.message ||
                'Unable to restore this product. Please try again.'
            );
        } finally {
            setUpdatingProductId(null);
        }
    };

    const filteredProducts = useMemo(() => {
        return products.filter((product) => {
            const searchValue = search.toLowerCase();

            const matchesSearch =
                product.name?.toLowerCase().includes(searchValue) ||
                product.sku?.toLowerCase().includes(searchValue) ||
                product.slug?.toLowerCase().includes(searchValue);

            const matchesCategory =
                categoryFilter === 'ALL' ||
                String(product.categoryId) === categoryFilter;

            const stock = Number(product.stockQuantity || 0);

            const matchesStock =
                stockFilter === 'ALL' ||
                (stockFilter === 'IN_STOCK' && stock > 10) ||
                (stockFilter === 'LOW_STOCK' && stock > 0 && stock <= 10) ||
                (stockFilter === 'OUT_OF_STOCK' && stock === 0);

            const matchesStatus =
                statusFilter === 'ALL' ||
                (statusFilter === 'ACTIVE' && product.active) ||
                (statusFilter === 'INACTIVE' && !product.active);

            return (
                matchesSearch &&
                matchesCategory &&
                matchesStock &&
                matchesStatus
            );
        });
    }, [
        products,
        search,
        categoryFilter,
        stockFilter,
        statusFilter,
    ]);

    const filteredDeletedProducts = useMemo(() => {
        return deletedProducts.filter((product) => {
            const searchValue = search.toLowerCase();
            const matchesSearch =
                product.name?.toLowerCase().includes(searchValue) ||
                product.sku?.toLowerCase().includes(searchValue) ||
                product.slug?.toLowerCase().includes(searchValue);
            const matchesCategory =
                categoryFilter === 'ALL' ||
                String(product.categoryId) === categoryFilter;
            const stock = Number(product.stockQuantity || 0);
            const matchesStock =
                stockFilter === 'ALL' ||
                (stockFilter === 'IN_STOCK' && stock > 10) ||
                (stockFilter === 'LOW_STOCK' && stock > 0 && stock <= 10) ||
                (stockFilter === 'OUT_OF_STOCK' && stock === 0);
            const matchesStatus =
                statusFilter === 'ALL' ||
                (statusFilter === 'ACTIVE' && product.active) ||
                (statusFilter === 'INACTIVE' && !product.active);

            return matchesSearch && matchesCategory && matchesStock && matchesStatus;
        });
    }, [deletedProducts, search, categoryFilter, stockFilter, statusFilter]);

    const visibleProducts = activeView === 'deleted'
        ? filteredDeletedProducts
        : filteredProducts;

    const totalProducts = products.length;

    const activeProducts = products.filter(
        (product) => product.active
    ).length;

    const lowStockProducts = products.filter(
        (product) =>
            product.active &&
            Number(product.stockQuantity) > 0 &&
            Number(product.stockQuantity) <= 10
    ).length;

    const outOfStockProducts = products.filter(
        (product) =>
            product.active &&
            Number(product.stockQuantity) === 0
    ).length;

    const getStockStatus = (quantity) => {
        const stock = Number(quantity || 0);

        if (stock === 0) {
            return { label: 'Out of stock', className: 'out' };
        }

        if (stock <= 10) {
            return { label: 'Low stock', className: 'low' };
        }

        return { label: 'In stock', className: 'good' };
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            maximumFractionDigits: 2,
        }).format(Number(price || 0));
    };

    return (
        <div className="ap-page">
            <style>{adminProductsStyles}</style>

            {/* Header */}
            <div className="ap-header">
                <div>
                    <div className="ap-breadcrumb">
                        Admin <span>/</span> Products
                    </div>

                    <h1>Products</h1>

                    <p>
                        Manage your store products, inventory and pricing.
                    </p>
                </div>

                <div className="ap-header-actions">
                    <button
                        className="ap-refresh-btn"
                        onClick={refreshProductLists}
                        disabled={loading}
                        type="button"
                    >
                        <RefreshCw
                            size={17}
                            className={loading ? 'ap-spinning' : ''}
                        />
                        Refresh
                    </button>

                    <button
                        className="ap-add-btn"
                        onClick={openAddModal}
                        type="button"
                    >
                        <Plus size={19} />
                        Add Product
                    </button>
                </div>
            </div>

            {/* Notifications */}
            {message && (
                <div className="ap-alert ap-success-alert">
                    <CheckCircle size={18} />
                    {message}
                    <button
                        type="button"
                        onClick={() => setMessage('')}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {error && !modalOpen && (
                <div className="ap-alert ap-error-alert">
                    <AlertCircle size={18} />
                    {error}
                    <button
                        type="button"
                        onClick={() => setError('')}
                    >
                        <X size={17} />
                    </button>
                </div>
            )}

            {/* Summary cards */}
            <div className="ap-stats-grid">
                <div className="ap-stat-card">
                    <div className="ap-stat-icon purple">
                        <Package size={22} />
                    </div>
                    <div>
                        <span>Total Products</span>
                        <h2>{totalProducts}</h2>
                        <small>All products</small>
                    </div>
                </div>

                <div className="ap-stat-card">
                    <div className="ap-stat-icon green">
                        <CheckCircle size={22} />
                    </div>
                    <div>
                        <span>Active Products</span>
                        <h2>{activeProducts}</h2>
                        <small>Visible in store</small>
                    </div>
                </div>

                <div className="ap-stat-card">
                    <div className="ap-stat-icon orange">
                        <AlertTriangle size={22} />
                    </div>
                    <div>
                        <span>Low Stock</span>
                        <h2>{lowStockProducts}</h2>
                        <small>10 or fewer items</small>
                    </div>
                </div>

                <div className="ap-stat-card">
                    <div className="ap-stat-icon red">
                        <Boxes size={22} />
                    </div>
                    <div>
                        <span>Out of Stock</span>
                        <h2>{outOfStockProducts}</h2>
                        <small>Needs restocking</small>
                    </div>
                </div>
            </div>

            {/* Products section */}
            <div className="ap-content-card">
                <div className="ap-view-tabs">
                    <button
                        type="button"
                        className={activeView === 'active' ? 'selected' : ''}
                        onClick={() => setActiveView('active')}
                    >
                        <Package size={16} />
                        All Products
                        <span>{totalProducts}</span>
                    </button>
                    <button
                        type="button"
                        className={activeView === 'deleted' ? 'selected' : ''}
                        onClick={() => setActiveView('deleted')}
                    >
                        <Trash2 size={16} />
                        Deleted Products
                        <span>{deletedProducts.length}</span>
                    </button>
                </div>

                <div className="ap-content-heading">
                    <div>
                        <h2>{activeView === 'deleted' ? 'Deleted Products' : 'All Products'}</h2>
                        <p>
                            Showing {visibleProducts.length} of {activeView === 'deleted' ? deletedProducts.length : totalProducts} products
                        </p>
                    </div>

                    <button
                        className="ap-filter-toggle"
                        type="button"
                        onClick={() => setShowFilters(!showFilters)}
                    >
                        <Filter size={17} />
                        Filters
                    </button>
                </div>

                {/* Search and filters */}
                <div className="ap-toolbar">
                    <div className="ap-search-box">
                        <Search size={18} />
                        <input
                            type="text"
                            placeholder="Search by product name, SKU or slug..."
                            value={search}
                            onChange={(event) => setSearch(event.target.value)}
                        />

                        {search && (
                            <button
                                type="button"
                                onClick={() => setSearch('')}
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>

                    <div className={`ap-filters ${showFilters ? 'show' : ''}`}>
                        <select
                            value={categoryFilter}
                            onChange={(event) => setCategoryFilter(event.target.value)}
                        >
                            <option value="ALL">All Categories</option>
                            {categories.map((category) => (
                                <option
                                    key={category.id}
                                    value={String(category.id)}
                                >
                                    {category.name}
                                </option>
                            ))}
                        </select>

                        <select
                            value={stockFilter}
                            onChange={(event) => setStockFilter(event.target.value)}
                        >
                            <option value="ALL">All Stock</option>
                            <option value="IN_STOCK">In Stock</option>
                            <option value="LOW_STOCK">Low Stock</option>
                            <option value="OUT_OF_STOCK">Out of Stock</option>
                        </select>

                        <select
                            value={statusFilter}
                            onChange={(event) => setStatusFilter(event.target.value)}
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                        </select>
                    </div>
                </div>

                {/* Product table */}
                {loading ? (
                    <div className="ap-loading">
                        <RefreshCw size={28} className="ap-spinning" />
                        <p>Loading products...</p>
                    </div>
                ) : visibleProducts.length === 0 ? (
                    <div className="ap-empty">
                        <div className="ap-empty-icon">
                            <Package size={34} />
                        </div>
                        <h3>{activeView === 'deleted' ? 'No deleted products' : 'No products found'}</h3>
                        <p>
                            {activeView === 'deleted'
                                ? 'Products you move to Deleted Products will appear here.'
                                : 'Try changing your search or filters, or add a new product.'}
                        </p>
                        {activeView === 'active' && (
                            <button
                                className="ap-add-btn"
                                onClick={openAddModal}
                                type="button"
                            >
                                <Plus size={18} />
                                Add Product
                            </button>
                        )}
                    </div>
                ) : (
                    <div className="ap-table-wrapper">
                        <table className="ap-table">
                            <thead>
                                <tr>
                                    <th>Product</th>
                                    <th>SKU</th>
                                    <th>Category</th>
                                    <th>Price</th>
                                    <th>Stock</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>

                            <tbody>
                                {visibleProducts.map((product) => {
                                    const stockStatus = getStockStatus(
                                        product.stockQuantity
                                    );
                                    const imageCount = Array.isArray(product.imageUrls)
                                        ? product.imageUrls.length
                                        : product.imageUrl ? 1 : 0;

                                    return (
                                        <tr key={product.id}>
                                            <td>
                                                <div className="ap-product-cell">
                                                    <div className="ap-product-image">
                                                        {product.imageUrl ? (
                                                            <img
                                                                src={getImageSrc(product.imageUrl)}
                                                                alt={product.name}
                                                                onError={(event) => {
                                                                    event.currentTarget.style.display = 'none';
                                                                }}
                                                            />
                                                        ) : (
                                                            <ImageIcon size={23} />
                                                        )}
                                                        {imageCount > 1 && (
                                                            <span className="ap-image-count">
                                                                {imageCount}
                                                            </span>
                                                        )}
                                                    </div>

                                                    <div className="ap-product-info">
                                                        <strong>{product.name}</strong>
                                                        <span>{product.slug}</span>

                                                        {product.featured && (
                                                            <span className="ap-featured-label">
                                                                <Star size={11} fill="currentColor" />
                                                                Featured
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </td>

                                            <td>
                                                <span className="ap-sku">
                                                    {product.sku}
                                                </span>
                                            </td>

                                            <td>
                                                {product.categoryName || 'Uncategorized'}
                                            </td>

                                            <td>
                                                <div className="ap-price">
                                                    <strong>
                                                        {formatPrice(product.price)}
                                                    </strong>

                                                    {product.compareAtPrice && (
                                                        <del>
                                                            {formatPrice(product.compareAtPrice)}
                                                        </del>
                                                    )}
                                                </div>
                                            </td>

                                            <td>
                                                <span className={`ap-stock ${stockStatus.className}`}>
                                                    {product.stockQuantity}
                                                    <small>{stockStatus.label}</small>
                                                </span>
                                            </td>

                                            <td>
                                                <span
                                                    className={`ap-status ${product.active ? 'active' : 'inactive'
                                                        }`}
                                                >
                                                    {product.active ? (
                                                        <Eye size={13} />
                                                    ) : (
                                                        <EyeOff size={13} />
                                                    )}
                                                    {product.active ? 'Active' : 'Inactive'}
                                                </span>
                                            </td>

                                            <td>
                                                <div className="ap-action-buttons">
                                                    {activeView === 'deleted' ? (
                                                        <button
                                                            className="ap-restore-btn"
                                                            title="Restore product"
                                                            aria-label="Restore product"
                                                            type="button"
                                                            disabled={updatingProductId !== null}
                                                            onClick={() => handleRestoreProduct(product)}
                                                        >
                                                            {updatingProductId === product.id ? (
                                                                <RefreshCw size={16} className="ap-spinning" />
                                                            ) : (
                                                                <RotateCcw size={16} />
                                                            )}
                                                        </button>
                                                    ) : (
                                                        <>
                                                            <button
                                                                className="ap-edit-btn"
                                                                title="Edit product"
                                                                type="button"
                                                                disabled={updatingProductId === product.id}
                                                                onClick={() => openEditModal(product)}
                                                            >
                                                                <Pencil size={16} />
                                                            </button>

                                                            <button
                                                                className={`ap-toggle-btn ${product.active ? 'disable' : 'enable'}`}
                                                                title={product.active ? 'Disable product' : 'Enable product'}
                                                                aria-label={product.active ? 'Disable product' : 'Enable product'}
                                                                type="button"
                                                                disabled={updatingProductId !== null}
                                                                onClick={() => handleToggleProductStatus(product)}
                                                            >
                                                                {updatingProductId === product.id ? (
                                                                    <RefreshCw size={16} className="ap-spinning" />
                                                                ) : product.active ? (
                                                                    <EyeOff size={16} />
                                                                ) : (
                                                                    <Eye size={16} />
                                                                )}
                                                            </button>

                                                            <button
                                                                className="ap-delete-btn"
                                                                title="Move to Deleted Products"
                                                                type="button"
                                                                disabled={updatingProductId !== null}
                                                                onClick={() => setDeleteProduct(product)}
                                                            >
                                                                <Trash2 size={16} />
                                                            </button>
                                                        </>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Add/Edit modal */}
            {modalOpen && (
                <div className="ap-modal-overlay" onMouseDown={closeModal}>
                    <div
                        className="ap-modal"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="ap-modal-header">
                            <div>
                                <h2>
                                    {editingProduct ? 'Edit Product' : 'Add New Product'}
                                </h2>
                                <p>
                                    {editingProduct
                                        ? 'Update your product information.'
                                        : 'Enter the details to add a product to your store.'}
                                </p>
                            </div>

                            <button
                                className="ap-modal-close"
                                type="button"
                                onClick={closeModal}
                                disabled={saving}
                            >
                                <X size={21} />
                            </button>
                        </div>

                        <form onSubmit={handleSubmit}>
                            {error && (
                                <div className="ap-alert ap-error-alert">
                                    <AlertCircle size={17} />
                                    {error}
                                </div>
                            )}

                            <div className="ap-form-grid">
                                <div className="ap-form-group ap-full">
                                    <label>Product Name *</label>
                                    <input
                                        name="name"
                                        value={form.name}
                                        onChange={handleFormChange}
                                        placeholder="Example: Men's Casual Shirt"
                                        required
                                    />
                                </div>

                                <div className="ap-form-group">
                                    <label>Product Slug *</label>
                                    <input
                                        name="slug"
                                        value={form.slug}
                                        onChange={handleFormChange}
                                        placeholder="fresh-tomatoes"
                                        required
                                    />
                                </div>

                                <div className="ap-form-group">
                                    <label>SKU *</label>
                                    <input
                                        name="sku"
                                        value={form.sku}
                                        onChange={handleFormChange}
                                        placeholder="MADY-VEG-001"
                                        required
                                    />
                                </div>

                                <div className="ap-form-group ap-full">
                                    <label>Short Description</label>
                                    <input
                                        name="shortDescription"
                                        value={form.shortDescription}
                                        onChange={handleFormChange}
                                        placeholder="A short description of the product"
                                    />
                                </div>

                                <div className="ap-form-group ap-full">
                                    <label>Full Description</label>
                                    <textarea
                                        name="description"
                                        value={form.description}
                                        onChange={handleFormChange}
                                        rows="3"
                                        placeholder="Describe your product..."
                                    />
                                </div>

                                <div className="ap-form-group">
                                    <label>Price (₹) *</label>
                                    <input
                                        type="number"
                                        name="price"
                                        value={form.price}
                                        onChange={handleFormChange}
                                        min="0.01"
                                        step="0.01"
                                        placeholder="149.00"
                                        required
                                    />
                                </div>

                                <div className="ap-form-group">
                                    <label>Compare-at Price (₹)</label>
                                    <input
                                        type="number"
                                        name="compareAtPrice"
                                        value={form.compareAtPrice}
                                        onChange={handleFormChange}
                                        min="0"
                                        step="0.01"
                                        placeholder="199.00"
                                    />
                                </div>

                                {!hasSizeVariants ? (
                                    <div className="ap-form-group">
                                        <label>Stock Quantity *</label>
                                        <input
                                            type="number"
                                            name="stockQuantity"
                                            value={form.stockQuantity}
                                            onChange={handleFormChange}
                                            min="0"
                                            step="1"
                                            placeholder="50"
                                            required
                                        />
                                    </div>
                                ) : (
                                    <div className="ap-variants-panel ap-full">
                                        <div className="ap-variants-heading">
                                            <div>
                                                <label>Size-wise Inventory *</label>
                                                <p>Add each available size and enter its stock separately.</p>
                                            </div>
                                            <strong>Total stock: {totalVariantStock}</strong>
                                        </div>

                                        <div className="ap-size-suggestions">
                                            <span>Quick add:</span>
                                            {(suggestedSizes[form.department] || []).map((size) => (
                                                <button
                                                    key={size}
                                                    type="button"
                                                    onClick={() => addVariantRow(size)}
                                                    disabled={variantRows.some((variant) =>
                                                        variant.size.trim().toLowerCase() === size.toLowerCase()
                                                    )}
                                                >
                                                    + {size}
                                                </button>
                                            ))}
                                        </div>

                                        <div className="ap-variant-list">
                                            {variantRows.map((variant, index) => (
                                                <div className="ap-variant-row" key={`${index}-${variant.size}`}>
                                                    <div className="ap-form-group">
                                                        <label>Size</label>
                                                        <input
                                                            value={variant.size}
                                                            onChange={(event) => handleVariantChange(index, 'size', event.target.value)}
                                                            placeholder="Enter size (e.g. M or 32)"
                                                            maxLength={30}
                                                        />
                                                    </div>
                                                    <div className="ap-form-group">
                                                        <label>Stock quantity</label>
                                                        <input
                                                            type="number"
                                                            min="0"
                                                            step="1"
                                                            value={variant.stockQuantity}
                                                            onChange={(event) => handleVariantChange(index, 'stockQuantity', event.target.value)}
                                                        />
                                                    </div>
                                                    <button
                                                        type="button"
                                                        className="ap-variant-remove"
                                                        onClick={() => removeVariantRow(index)}
                                                        aria-label={`Remove size ${variant.size || index + 1}`}
                                                        title="Remove size"
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            ))}
                                            {variantRows.length === 0 && (
                                                <div className="ap-variants-empty">
                                                    No sizes added yet. Choose a suggested size or add a custom size.
                                                </div>
                                            )}
                                        </div>

                                        <button
                                            type="button"
                                            className="ap-add-variant-btn"
                                            onClick={() => addVariantRow('')}
                                        >
                                            <Plus size={15} /> Add custom size
                                        </button>
                                    </div>
                                )}

                                <div className="ap-form-group">
                                    <label>Department *</label>
                                    <select
                                        value={form.department}
                                        onChange={handleDepartmentChange}
                                        required
                                    >
                                        <option value="">Select department</option>
                                        {departmentOptions.map((department) => (
                                            <option key={department} value={department}>
                                                {department}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="ap-form-group">
                                    <label>Category Group *</label>
                                    <select
                                        value={form.menuGroup}
                                        onChange={handleMenuGroupChange}
                                        disabled={!form.department}
                                        required
                                    >
                                        <option value="">Select category group</option>
                                        {availableMenuGroups.map((menuGroup) => (
                                            <option key={menuGroup} value={menuGroup}>
                                                {menuGroup}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="ap-form-group ap-full">
                                    <label>Category *</label>
                                    <select
                                        name="categoryId"
                                        value={form.categoryId}
                                        onChange={handleFormChange}
                                        disabled={!form.menuGroup}
                                        required
                                    >
                                        <option value="">Select category</option>
                                        {availableFormCategories.map((category) => (
                                            <option
                                                key={category.id}
                                                value={String(category.id)}
                                            >
                                                {category.name}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Product images (gallery) */}
                                <div className="ap-form-group ap-full">
                                    <label>Product Images ({galleryImages.length}/{MAX_IMAGES})</label>
                                    <input
                                        ref={fileInputRef}
                                        type="file"
                                        multiple
                                        accept="image/jpeg,image/png,image/webp"
                                        onChange={handleImageFileChange}
                                        className="ap-hidden-file-input"
                                    />

                                    <div className="ap-upload-row">
                                        <button
                                            type="button"
                                            className="ap-upload-select-btn"
                                            onClick={() => fileInputRef.current?.click()}
                                            disabled={imageUploading || saving}
                                        >
                                            <ImageIcon size={16} />
                                            Choose Images
                                        </button>
                                        <span className="ap-upload-filename">
                                            {selectedImageFiles.length > 0
                                                ? `${selectedImageFiles.length} file(s) selected`
                                                : 'JPG, PNG or WEBP · Max 5 MB each · Select multiple'}
                                        </span>
                                        <button
                                            type="button"
                                            className="ap-upload-btn"
                                            onClick={handleImageUpload}
                                            disabled={selectedImageFiles.length === 0 || imageUploading || saving}
                                        >
                                            {imageUploading ? (
                                                <><RefreshCw size={15} className="ap-spinning" /> Uploading...</>
                                            ) : (
                                                'Upload Images'
                                            )}
                                        </button>
                                    </div>

                                    {imagePreviews.length > 0 && (
                                        <div className="ap-gallery">
                                            {imagePreviews.map((src, i) => (
                                                <div className="ap-gallery-item pending" key={src}>
                                                    <img src={src} alt={`Selected ${i + 1}`} />
                                                    <span className="ap-gallery-badge">Not uploaded</span>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    <label htmlFor="ap-image-url">Or add an image by URL</label>
                                    <div className="ap-upload-row">
                                        <input
                                            id="ap-image-url"
                                            name="imageUrl"
                                            value={form.imageUrl}
                                            onChange={handleFormChange}
                                            placeholder="https://example.com/product.jpg or /uploads/products/..."
                                            style={{ flex: 1 }}
                                        />
                                        <button
                                            type="button"
                                            className="ap-upload-select-btn"
                                            onClick={handleAddImageUrl}
                                            disabled={!form.imageUrl.trim()}
                                        >
                                            <Plus size={15} /> Add
                                        </button>
                                    </div>

                                    {galleryImages.length > 0 && (
                                        <div className="ap-gallery">
                                            {galleryImages.map((url, index) => (
                                                <div className="ap-gallery-item" key={`${url}-${index}`}>
                                                    <img
                                                        src={getImageSrc(url)}
                                                        alt={`Product ${index + 1}`}
                                                        onError={(event) => {
                                                            event.currentTarget.style.opacity = 0.3;
                                                        }}
                                                    />
                                                    {index === 0 ? (
                                                        <span className="ap-gallery-badge main">Main</span>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="ap-gallery-main-btn"
                                                            onClick={() => makeMainImage(index)}
                                                        >
                                                            Set main
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        className="ap-gallery-remove"
                                                        onClick={() => removeGalleryImage(index)}
                                                        aria-label="Remove image"
                                                    >
                                                        <X size={13} />
                                                    </button>
                                                </div>
                                            ))}
                                        </div>
                                    )}
                                </div>

                                <div className="ap-featured-checkbox ap-full">
                                    <label>
                                        <input
                                            type="checkbox"
                                            name="featured"
                                            checked={form.featured}
                                            onChange={handleFormChange}
                                        />

                                        <span>
                                            <Star size={16} />
                                            Mark as featured product
                                        </span>
                                    </label>
                                </div>

                                {/* Mix & Match offer settings */}
                                <div className="ap-mix-match-panel ap-full">
                                    <div className="ap-mix-match-heading">
                                        <div>
                                            <strong>Mix & Match Offer</strong>
                                            <p>
                                                Make this product eligible for the 3 items for ₹999 offer.
                                            </p>
                                        </div>
                                        <label className="ap-mix-match-toggle">
                                            <input
                                                type="checkbox"
                                                name="mixMatchEligible"
                                                checked={form.mixMatchEligible}
                                                onChange={(event) => {
                                                    const enabled = event.target.checked;
                                                    setForm((previous) => ({
                                                        ...previous,
                                                        mixMatchEligible: enabled,
                                                        mixMatchGroup: enabled ? previous.mixMatchGroup : '',
                                                    }));
                                                }}
                                            />
                                            <span>{form.mixMatchEligible ? 'Enabled' : 'Disabled'}</span>
                                        </label>
                                    </div>

                                    {form.mixMatchEligible && (
                                        <div className="ap-form-group ap-mix-match-group">
                                            <label htmlFor="mixMatchGroup">Offer Group *</label>
                                            <select
                                                id="mixMatchGroup"
                                                name="mixMatchGroup"
                                                value={form.mixMatchGroup}
                                                onChange={handleFormChange}
                                                required={form.mixMatchEligible}
                                            >
                                                <option value="">Select offer group</option>
                                                <option value="SHIRT">SHIRT — 3 Shirts for ₹999</option>
                                                <option value="PANT">PANT — 3 Pants for ₹999</option>
                                            </select>
                                            <small>
                                                Shirts and pants are counted separately. Customers can mix different
                                                eligible products within the same group.
                                            </small>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="ap-modal-footer">
                                <button
                                    type="button"
                                    className="ap-cancel-btn"
                                    onClick={closeModal}
                                    disabled={saving}
                                >
                                    Cancel
                                </button>

                                <button
                                    type="submit"
                                    className="ap-add-btn"
                                    disabled={saving || imageUploading}
                                >
                                    {saving ? (
                                        <>
                                            <RefreshCw size={17} className="ap-spinning" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <CheckCircle size={17} />
                                            {editingProduct
                                                ? 'Update Product'
                                                : 'Save Product'}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}

            {/* Delete confirmation */}
            {deleteProduct && (
                <div
                    className="ap-modal-overlay"
                    onMouseDown={() => setDeleteProduct(null)}
                >
                    <div
                        className="ap-delete-modal"
                        onMouseDown={(event) => event.stopPropagation()}
                    >
                        <div className="ap-delete-icon">
                            <AlertTriangle size={28} />
                        </div>

                        <h2>Move to Deleted Products?</h2>

                        <p>
                            Are you sure you want to move{' '}
                            <strong>{deleteProduct.name}</strong> to Deleted Products?
                            It will be hidden from customers. You can restore it later.
                        </p>

                        <div className="ap-delete-actions">
                            <button
                                type="button"
                                className="ap-cancel-btn"
                                onClick={() => setDeleteProduct(null)}
                            >
                                Cancel
                            </button>

                            <button
                                type="button"
                                className="ap-confirm-delete"
                                onClick={handleDelete}
                            >
                                <Trash2 size={16} />
                                Move to Deleted
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

const adminProductsStyles = `
.ap-page {
    width: 100%;
    min-width: 0;
    color: #172033;
    font-family: inherit;
    padding-bottom: 30px;
}

.ap-page * {
    box-sizing: border-box;
}

.ap-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    margin-bottom: 26px;
}

.ap-breadcrumb {
    color: #8791a5;
    font-size: 13px;
    margin-bottom: 9px;
}

.ap-breadcrumb span {
    margin: 0 7px;
    color: #c1c7d1;
}

.ap-header h1 {
    margin: 0;
    font-size: 27px;
    font-weight: 750;
    letter-spacing: -0.7px;
    color: #182235;
}

.ap-header p {
    color: #8992a4;
    margin: 7px 0 0;
    font-size: 14px;
}

.ap-header-actions {
    display: flex;
    align-items: center;
    gap: 10px;
}

.ap-add-btn,
.ap-refresh-btn,
.ap-cancel-btn,
.ap-confirm-delete {
    min-height: 42px;
    padding: 0 17px;
    border-radius: 9px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 8px;
    font-size: 13px;
    font-weight: 650;
    cursor: pointer;
    transition: 0.2s ease;
}

.ap-add-btn {
    color: #fff;
    background: #5b50df;
    border: 1px solid #5b50df;
    box-shadow: 0 4px 10px rgba(91, 80, 223, 0.15);
}

.ap-add-btn:hover {
    background: #493dcc;
    transform: translateY(-1px);
}

.ap-add-btn:disabled,
.ap-refresh-btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
    transform: none;
}

.ap-refresh-btn {
    color: #515c70;
    background: #fff;
    border: 1px solid #e5e8ef;
}

.ap-refresh-btn:hover {
    background: #f7f8fc;
}

.ap-spinning {
    animation: ap-spin 1s linear infinite;
}

@keyframes ap-spin {
    to { transform: rotate(360deg); }
}

.ap-alert {
    padding: 12px 15px;
    border-radius: 9px;
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: 13px;
    margin-bottom: 18px;
}

.ap-alert button {
    margin-left: auto;
    display: flex;
    border: 0;
    background: transparent;
    cursor: pointer;
    color: inherit;
}

.ap-success-alert {
    color: #14784b;
    background: #eaf8f0;
    border: 1px solid #c9ecd8;
}

.ap-error-alert {
    color: #bd3434;
    background: #fff0f0;
    border: 1px solid #f5d0d0;
}

.ap-stats-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 16px;
    margin-bottom: 24px;
}

.ap-stat-card {
    background: #fff;
    border: 1px solid #eaedf2;
    border-radius: 13px;
    padding: 20px;
    display: flex;
    align-items: center;
    gap: 15px;
    min-width: 0;
    box-shadow: 0 3px 12px rgba(22, 34, 55, 0.025);
}

.ap-stat-icon {
    width: 47px;
    height: 47px;
    border-radius: 12px;
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
}

.ap-stat-icon.purple {
    color: #6658df;
    background: #f0edff;
}

.ap-stat-icon.green {
    color: #20a36b;
    background: #e9f8f0;
}

.ap-stat-icon.orange {
    color: #dc8a28;
    background: #fff4e5;
}

.ap-stat-icon.red {
    color: #dc5555;
    background: #fff0f0;
}

.ap-stat-card span {
    color: #818b9d;
    font-size: 12px;
    font-weight: 550;
}

.ap-stat-card h2 {
    margin: 4px 0;
    font-size: 25px;
    color: #202b3e;
    font-weight: 750;
}

.ap-stat-card small {
    color: #a0a8b5;
    font-size: 11px;
}

.ap-content-card {
    background: #fff;
    border: 1px solid #eaedf2;
    border-radius: 13px;
    padding: 22px;
    box-shadow: 0 3px 12px rgba(22, 34, 55, 0.025);
}

.ap-view-tabs {
    display: flex;
    flex-wrap: wrap;
    gap: 9px;
    margin-bottom: 22px;
    border-bottom: 1px solid #edf0f4;
    padding-bottom: 13px;
}

.ap-view-tabs button {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    border: 1px solid #e5e8ef;
    background: #fff;
    color: #657086;
    padding: 10px 14px;
    border-radius: 8px;
    font-size: 12px;
    font-weight: 650;
    cursor: pointer;
}

.ap-view-tabs button.selected {
    color: #5b50df;
    background: #f4f2ff;
    border-color: #dcd7ff;
}

.ap-view-tabs button span {
    background: #f0f1f5;
    color: #667085;
    border-radius: 20px;
    padding: 2px 7px;
    font-size: 10px;
}

.ap-view-tabs button.selected span {
    background: #e5e1ff;
    color: #5b50df;
}

.ap-content-heading {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 15px;
    margin-bottom: 20px;
}

.ap-content-heading h2 {
    margin: 0;
    font-size: 17px;
    color: #202b3e;
    font-weight: 700;
}

.ap-content-heading p {
    margin: 5px 0 0;
    color: #929bad;
    font-size: 12px;
}

.ap-filter-toggle {
    display: none;
    align-items: center;
    gap: 7px;
    border: 1px solid #e5e8ef;
    background: #fff;
    padding: 9px 12px;
    border-radius: 8px;
    color: #5a6476;
    cursor: pointer;
}

.ap-toolbar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 13px;
    margin-bottom: 20px;
}

.ap-search-box {
    height: 42px;
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 0 12px;
    border: 1px solid #e5e8ef;
    border-radius: 8px;
    color: #9aa3b2;
    flex: 1;
    max-width: 430px;
}

.ap-search-box:focus-within {
    border-color: #8178e9;
    box-shadow: 0 0 0 3px rgba(91, 80, 223, 0.08);
}

.ap-search-box input {
    width: 100%;
    min-width: 0;
    border: 0;
    outline: 0;
    font-size: 12px;
    color: #344054;
    background: transparent;
}

.ap-search-box input::placeholder {
    color: #a5adba;
}

.ap-search-box button {
    display: flex;
    border: 0;
    background: transparent;
    color: #9aa3b2;
    cursor: pointer;
}

.ap-filters {
    display: flex;
    align-items: center;
    gap: 9px;
}

.ap-filters select,
.ap-form-group select {
    height: 42px;
    min-width: 130px;
    padding: 0 12px;
    border: 1px solid #e5e8ef;
    border-radius: 8px;
    outline: none;
    background: #fff;
    color: #536074;
    font-size: 12px;
    cursor: pointer;
}

.ap-filters select:focus,
.ap-form-group select:focus {
    border-color: #8178e9;
}

.ap-table-wrapper {
    width: 100%;
    overflow-x: auto;
}

.ap-table {
    width: 100%;
    border-collapse: collapse;
    min-width: 850px;
    text-align: left;
}

.ap-table thead {
    background: #f8f9fc;
}

.ap-table th {
    padding: 13px 12px;
    color: #8993a5;
    font-size: 11px;
    font-weight: 650;
    white-space: nowrap;
    border-bottom: 1px solid #edf0f4;
}

.ap-table td {
    padding: 14px 12px;
    border-bottom: 1px solid #f0f1f5;
    color: #596477;
    font-size: 12px;
    vertical-align: middle;
}

.ap-table tbody tr:hover {
    background: #fcfcff;
}

.ap-table tbody tr:last-child td {
    border-bottom: 0;
}

.ap-product-cell {
    display: flex;
    align-items: center;
    gap: 11px;
    min-width: 190px;
}

.ap-product-image {
    position: relative;
    width: 47px;
    height: 47px;
    border-radius: 8px;
    background: #f3f4f8;
    display: flex;
    align-items: center;
    justify-content: center;
    color: #a5adba;
    overflow: hidden;
    flex-shrink: 0;
}

.ap-product-image img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.ap-image-count {
    position: absolute;
    right: 3px;
    bottom: 3px;
    min-width: 16px;
    padding: 1px 4px;
    border-radius: 8px;
    background: rgba(23, 32, 51, 0.78);
    color: #fff;
    font-size: 9px;
    font-weight: 700;
    text-align: center;
}

.ap-product-info {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
}

.ap-product-info strong {
    color: #263247;
    font-size: 12px;
    font-weight: 650;
}

.ap-product-info > span:not(.ap-featured-label) {
    color: #9ba4b2;
    font-size: 10px;
    overflow-wrap: anywhere;
}

.ap-featured-label {
    color: #b17a18;
    background: #fff7e6;
    padding: 3px 6px;
    border-radius: 4px;
    font-size: 9px;
    display: inline-flex;
    align-items: center;
    gap: 3px;
}

.ap-sku {
    background: #f5f6fa;
    border-radius: 5px;
    padding: 5px 7px;
    color: #657086;
    font-size: 10px;
    white-space: nowrap;
}

.ap-price {
    display: flex;
    flex-direction: column;
    gap: 3px;
    white-space: nowrap;
}

.ap-price strong {
    color: #29364a;
    font-size: 12px;
}

.ap-price del {
    color: #aab1bc;
    font-size: 10px;
}

.ap-stock {
    display: inline-flex;
    flex-direction: column;
    gap: 3px;
    font-weight: 700;
    font-size: 12px;
}

.ap-stock small {
    font-weight: 500;
    font-size: 9px;
}

.ap-stock.good { color: #199764; }
.ap-stock.good small { color: #55a985; }

.ap-stock.low { color: #d48b28; }
.ap-stock.low small { color: #d49a4c; }

.ap-stock.out { color: #d94c4c; }
.ap-stock.out small { color: #d97878; }

.ap-status {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    border-radius: 20px;
    padding: 6px 9px;
    font-size: 10px;
    font-weight: 650;
    white-space: nowrap;
}

.ap-status.active {
    background: #eaf8f0;
    color: #168653;
}

.ap-status.inactive {
    background: #f0f1f4;
    color: #7b8493;
}

.ap-action-buttons {
    display: flex;
    align-items: center;
    gap: 7px;
}

.ap-edit-btn,
.ap-delete-btn,
.ap-toggle-btn,
.ap-restore-btn {
    width: 31px;
    height: 31px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    cursor: pointer;
    transition: 0.2s;
}

.ap-edit-btn {
    background: #f0efff;
    color: #6559d8;
    border: 1px solid #e6e3ff;
}

.ap-edit-btn:hover:not(:disabled) {
    background: #e2dfff;
}

.ap-edit-btn:disabled {
    opacity: 0.35;
    cursor: not-allowed;
}

.ap-restore-btn {
    background: #eaf8f0;
    color: #168653;
    border: 1px solid #c9ecd8;
}

.ap-restore-btn:hover:not(:disabled) {
    background: #d5f3e2;
}

.ap-restore-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.ap-delete-btn {
    background: #fff0f0;
    color: #d94c4c;
    border: 1px solid #ffe1e1;
}

.ap-delete-btn:hover:not(:disabled) {
    background: #ffe2e2;
}

.ap-toggle-btn {
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 7px;
    cursor: pointer;
    transition: 0.2s;
}

.ap-toggle-btn.disable {
    background: #fff4e5;
    color: #d48b28;
    border: 1px solid #ffe5bd;
}

.ap-toggle-btn.disable:hover:not(:disabled) {
    background: #ffe9c9;
}

.ap-toggle-btn.enable {
    background: #eaf8f0;
    color: #168653;
    border: 1px solid #c9ecd8;
}

.ap-toggle-btn.enable:hover:not(:disabled) {
    background: #d5f3e2;
}

.ap-toggle-btn:disabled,
.ap-delete-btn:disabled {
    opacity: 0.5;
    cursor: not-allowed;
}

.ap-loading,
.ap-empty {
    min-height: 260px;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: #929bad;
    text-align: center;
    gap: 12px;
}

.ap-loading p,
.ap-empty p {
    margin: 0;
    font-size: 13px;
}

.ap-empty-icon {
    width: 65px;
    height: 65px;
    border-radius: 18px;
    background: #f2f0ff;
    color: #6b5fe0;
    display: flex;
    align-items: center;
    justify-content: center;
}

.ap-empty h3 {
    margin: 3px 0 0;
    color: #29364a;
    font-size: 16px;
}

.ap-empty .ap-add-btn {
    margin-top: 8px;
}

/* Modal */

.ap-modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: rgba(15, 23, 42, 0.55);
    backdrop-filter: blur(3px);
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 20px;
    overflow-y: auto;
}

.ap-modal {
    width: 100%;
    max-width: 720px;
    max-height: 92vh;
    overflow-y: auto;
    background: #fff;
    border-radius: 15px;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.ap-modal-header {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    padding: 22px 24px;
    border-bottom: 1px solid #edf0f4;
    position: sticky;
    top: 0;
    background: #fff;
    z-index: 2;
}

.ap-modal-header h2 {
    margin: 0;
    color: #202b3e;
    font-size: 19px;
}

.ap-modal-header p {
    margin: 6px 0 0;
    color: #929bad;
    font-size: 12px;
}

.ap-modal-close {
    border: 0;
    background: #f4f5f8;
    color: #687386;
    border-radius: 7px;
    width: 34px;
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
}

.ap-modal form {
    padding: 22px 24px 24px;
}

.ap-modal form > .ap-alert {
    margin-bottom: 18px;
}

.ap-form-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 17px;
}

.ap-form-group {
    display: flex;
    flex-direction: column;
    gap: 7px;
    min-width: 0;
}

.ap-full {
    grid-column: 1 / -1;
}

.ap-form-group label {
    color: #4b5669;
    font-size: 12px;
    font-weight: 650;
}

.ap-form-group input,
.ap-form-group textarea {
    width: 100%;
    border: 1px solid #e2e6ed;
    border-radius: 8px;
    padding: 11px 12px;
    outline: none;
    background: #fff;
    color: #344054;
    font-family: inherit;
    font-size: 12px;
    transition: 0.2s;
}

.ap-form-group input {
    height: 42px;
}

.ap-form-group textarea {
    resize: vertical;
    min-height: 80px;
}

.ap-form-group input:focus,
.ap-form-group textarea:focus {
    border-color: #8178e9;
    box-shadow: 0 0 0 3px rgba(91, 80, 223, 0.08);
}

.ap-form-group input::placeholder,
.ap-form-group textarea::placeholder {
    color: #adb5c1;
}

.ap-form-group select {
    width: 100%;
}

.ap-hidden-file-input {
    display: none !important;
}

.ap-upload-row {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 10px;
}

.ap-upload-select-btn,
.ap-upload-btn {
    min-height: 40px;
    padding: 0 13px;
    border-radius: 8px;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 7px;
    font-size: 12px;
    font-weight: 650;
    cursor: pointer;
}

.ap-upload-select-btn {
    color: #5b50df;
    background: #f4f2ff;
    border: 1px solid #e5e1ff;
}

.ap-upload-btn {
    color: #fff;
    background: #5b50df;
    border: 1px solid #5b50df;
}

.ap-upload-select-btn:disabled,
.ap-upload-btn:disabled {
    opacity: 0.55;
    cursor: not-allowed;
}

.ap-upload-filename {
    color: #8993a5;
    font-size: 11px;
    overflow-wrap: anywhere;
    flex: 1;
    min-width: 140px;
}

.ap-featured-checkbox {
    padding: 12px;
    border: 1px solid #eeeafa;
    background: #faf9ff;
    border-radius: 8px;
}

.ap-featured-checkbox label {
    display: flex;
    align-items: center;
    gap: 9px;
    cursor: pointer;
}

.ap-featured-checkbox input {
    width: 16px;
    height: 16px;
    accent-color: #5b50df;
}

.ap-featured-checkbox span {
    display: flex;
    align-items: center;
    gap: 7px;
    color: #6658c9;
    font-size: 12px;
    font-weight: 600;
}

.ap-modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: 10px;
    padding-top: 22px;
    margin-top: 20px;
    border-top: 1px solid #edf0f4;
}

.ap-cancel-btn {
    background: #fff;
    color: #657086;
    border: 1px solid #e2e6ed;
}

.ap-cancel-btn:hover {
    background: #f7f8fa;
}

.ap-delete-modal {
    width: 100%;
    max-width: 410px;
    background: #fff;
    padding: 28px;
    border-radius: 15px;
    text-align: center;
    box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.ap-delete-icon {
    width: 58px;
    height: 58px;
    border-radius: 50%;
    background: #fff1e9;
    color: #e1843c;
    display: flex;
    align-items: center;
    justify-content: center;
    margin: 0 auto 15px;
}

.ap-delete-modal h2 {
    color: #202b3e;
    font-size: 18px;
    margin: 0 0 9px;
}

.ap-delete-modal p {
    color: #818b9d;
    font-size: 12px;
    line-height: 1.7;
    margin: 0;
}

.ap-delete-modal p strong {
    color: #465166;
}

.ap-delete-actions {
    display: flex;
    justify-content: center;
    gap: 10px;
    margin-top: 23px;
}

.ap-confirm-delete {
    background: #d94c4c;
    color: #fff;
    border: 1px solid #d94c4c;
}

.ap-confirm-delete:hover {
    background: #bd3737;
}

/* Responsive */

@media (max-width: 1100px) {
    .ap-stats-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
    }

    .ap-toolbar {
        align-items: stretch;
        flex-direction: column;
    }

    .ap-search-box {
        max-width: none;
    }

    .ap-filters {
        flex-wrap: wrap;
    }

    .ap-filters select {
        flex: 1;
    }
}

@media (max-width: 700px) {
    .ap-header {
        align-items: flex-start;
        flex-direction: column;
    }

    .ap-header-actions {
        width: 100%;
    }

    .ap-header-actions button {
        flex: 1;
    }

    .ap-header h1 {
        font-size: 23px;
    }

    .ap-stats-grid {
        gap: 10px;
    }

    .ap-stat-card {
        padding: 13px;
        gap: 10px;
    }

    .ap-stat-icon {
        width: 38px;
        height: 38px;
    }

    .ap-stat-card h2 {
        font-size: 21px;
    }

    .ap-stat-card span {
        font-size: 10px;
    }

    .ap-content-card {
        padding: 14px;
    }

    .ap-filter-toggle {
        display: inline-flex;
    }

    .ap-filters {
        display: none;
    }

    .ap-filters.show {
        display: flex;
    }

    .ap-filters select {
        width: 100%;
        flex-basis: 100%;
    }

    .ap-form-grid {
        grid-template-columns: 1fr;
    }

    .ap-full {
        grid-column: auto;
    }

    .ap-modal-overlay {
        padding: 10px;
        align-items: flex-start;
    }

    .ap-modal {
        max-height: 96vh;
        margin: auto 0;
    }

    .ap-modal-header,
    .ap-modal form {
        padding-left: 17px;
        padding-right: 17px;
    }

    .ap-modal-footer {
        flex-wrap: wrap;
    }

    .ap-modal-footer button {
        flex: 1;
    }
}

@media (max-width: 420px) {
    .ap-stats-grid {
        grid-template-columns: 1fr;
    }

    .ap-stat-card {
        padding: 15px;
    }

    .ap-delete-modal {
        padding: 22px 17px;
    }
}

.ap-variants-panel {
    border: 1px solid #e7e5fb;
    background: #fbfaff;
    border-radius: 11px;
    padding: 16px;
}
.ap-variants-heading {
    display: flex;
    align-items: flex-start;
    justify-content: space-between;
    gap: 12px;
    margin-bottom: 14px;
}
.ap-variants-heading label {
    color: #354056;
    font-size: 13px;
    font-weight: 750;
}
.ap-variants-heading p {
    margin: 5px 0 0;
    color: #8a93a4;
    font-size: 11px;
}
.ap-variants-heading > strong {
    white-space: nowrap;
    color: #5b50df;
    background: #f0edff;
    padding: 8px 10px;
    border-radius: 7px;
    font-size: 12px;
}
.ap-size-suggestions {
    display: flex;
    align-items: center;
    flex-wrap: wrap;
    gap: 7px;
    margin-bottom: 14px;
}
.ap-size-suggestions span {
    color: #778196;
    font-size: 11px;
    margin-right: 3px;
}
.ap-size-suggestions button {
    border: 1px solid #e1defb;
    background: #fff;
    color: #5b50df;
    border-radius: 6px;
    padding: 6px 9px;
    font-size: 11px;
    cursor: pointer;
}
.ap-size-suggestions button:disabled {
    opacity: .35;
    cursor: not-allowed;
}
.ap-variant-list {
    display: flex;
    flex-direction: column;
    gap: 9px;
}
.ap-variant-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) 36px;
    align-items: end;
    gap: 10px;
    padding: 11px;
    border: 1px solid #ececf3;
    border-radius: 8px;
    background: #fff;
}
.ap-variant-remove {
    width: 36px;
    height: 42px;
    border: 1px solid #ffe0e0;
    border-radius: 7px;
    color: #d94c4c;
    background: #fff3f3;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
}
.ap-variants-empty {
    padding: 17px;
    text-align: center;
    color: #929bad;
    font-size: 11px;
    border: 1px dashed #dcd9f4;
    border-radius: 8px;
}
.ap-add-variant-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    margin-top: 12px;
    border: 0;
    background: transparent;
    color: #5b50df;
    font-size: 12px;
    font-weight: 700;
    cursor: pointer;
}
@media (max-width: 520px) {
    .ap-variants-heading {
        flex-direction: column;
    }
    .ap-variant-row {
        grid-template-columns: 1fr 1fr 34px;
        gap: 7px;
        padding: 8px;
    }
}

/* Image gallery */
.ap-gallery {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(86px, 1fr));
    gap: 10px;
    margin-top: 8px;
}
.ap-gallery-item {
    position: relative;
    aspect-ratio: 1;
    border-radius: 9px;
    overflow: hidden;
    border: 1px solid #e8ebf0;
    background: #f3f4f8;
}
.ap-gallery-item.pending {
    border-style: dashed;
}
.ap-gallery-item img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}
.ap-gallery-badge {
    position: absolute;
    left: 5px;
    bottom: 5px;
    font-size: 9px;
    font-weight: 700;
    padding: 3px 6px;
    border-radius: 4px;
    background: rgba(23, 32, 51, .75);
    color: #fff;
}
.ap-gallery-badge.main {
    background: #5b50df;
}
.ap-gallery-main-btn {
    position: absolute;
    left: 5px;
    bottom: 5px;
    font-size: 9px;
    font-weight: 700;
    padding: 3px 6px;
    border-radius: 4px;
    border: 0;
    cursor: pointer;
    background: rgba(255, 255, 255, .92);
    color: #5b50df;
}

.ap-mix-match-panel {
    border: 1px solid #dce7ff;
    background: #f7f9ff;
    border-radius: 11px;
    padding: 16px;
}
.ap-mix-match-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 14px;
}
.ap-mix-match-heading strong {
    display: block;
    color: #29364a;
    font-size: 13px;
    font-weight: 750;
}
.ap-mix-match-heading p {
    margin: 5px 0 0;
    color: #818b9d;
    font-size: 11px;
    line-height: 1.5;
}
.ap-mix-match-toggle {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    color: #4d5b73;
    font-size: 12px;
    font-weight: 650;
    white-space: nowrap;
    cursor: pointer;
}
.ap-mix-match-toggle input {
    width: 16px;
    height: 16px;
    accent-color: #5b50df;
}
.ap-mix-match-group {
    margin-top: 16px;
    max-width: 420px;
}
.ap-mix-match-group small {
    color: #818b9d;
    font-size: 10px;
    line-height: 1.5;
}
@media (max-width: 520px) {
    .ap-mix-match-heading {
        align-items: flex-start;
        flex-direction: column;
    }
}

.ap-gallery-remove {
    position: absolute;
    top: 5px;
    right: 5px;
    width: 22px;
    height: 22px;
    border-radius: 50%;
    border: 0;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    background: rgba(217, 76, 76, .92);
    color: #fff;
}
`;

export default AdminProducts;