
import api from '../../services/api';

// Get cart
const getCart = async () => {
    const response = await api.get('/cart');
    return response.data;
};

// Add product to cart with optional size variant
const addToCart = async (productId, variantId = null, quantity = 1) => {
    const response = await api.post('/cart/items', {
        productId,
        variantId,
        quantity,
    });

    return response.data;
};

// Update cart quantity
const updateCartQuantity = async (itemId, productId, quantity) => {
    const response = await api.put(`/cart/items/${itemId}`, {
        productId,
        quantity,
    });

    return response.data;
};

// Remove product from cart
const removeFromCart = async (itemId) => {
    const response = await api.delete(`/cart/items/${itemId}`);
    return response.data;
};

// Clear cart
const clearCart = async () => {
    const response = await api.delete('/cart/clear');
    return response.data;
};

const cartService = {
    getCart,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    clearCart,
};

export default cartService;
