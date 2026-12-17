
import api from '../../services/api';

// Get customer's wishlist
const getWishlist = async () => {
    const response = await api.get('/wishlist');
    return response.data;
};

// Add product to wishlist
const addToWishlist = async (productId) => {
    const response = await api.post('/wishlist', {
        productId,
    });
    return response.data;
};

// Remove product from wishlist
const removeFromWishlist = async (id) => {
    await api.delete(`/wishlist/${id}`);
};

const wishlistService = {
    getWishlist,
    addToWishlist,
    removeFromWishlist,
};

export default wishlistService;
