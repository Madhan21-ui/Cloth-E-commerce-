
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import cartService from './cartService';

// Get cart
export const getCart = createAsyncThunk(
    'cart/getCart',
    async (_, thunkAPI) => {
        try {
            return await cartService.getCart();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to load cart'
            );
        }
    }
);

// Add product to cart
export const addToCart = createAsyncThunk(
    'cart/addToCart',
    async ({ productId, variantId = null, quantity = 1 }, thunkAPI) => {
        try {
            return await cartService.addToCart(
                productId,
                variantId,
                quantity
            );
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to add product'
            );
        }
    }
);

// Update cart quantity
export const updateCartQuantity = createAsyncThunk(
    'cart/updateCartQuantity',
    async ({ itemId, productId, quantity }, thunkAPI) => {
        try {
            return await cartService.updateCartQuantity(
                itemId,
                productId,
                quantity
            );
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to update quantity'
            );
        }
    }
);

// Remove product from cart
export const removeFromCart = createAsyncThunk(
    'cart/removeFromCart',
    async (itemId, thunkAPI) => {
        try {
            return await cartService.removeFromCart(itemId);
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to remove product'
            );
        }
    }
);

// Clear cart
export const clearCart = createAsyncThunk(
    'cart/clearCart',
    async (_, thunkAPI) => {
        try {
            return await cartService.clearCart();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to clear cart'
            );
        }
    }
);

const initialState = {
    cartId: null,
    items: [],
    totalItems: 0,
    subtotal: 0,
    mixMatchDiscount: 0,
    payableAmount: 0,
    isLoading: false,
    isError: false,
    message: '',
};

// Reusable cart response updater
const updateCartState = (state, payload) => {
    state.cartId = payload.cartId ?? null;
    state.items = payload.items ?? [];
    state.totalItems = payload.totalItems ?? 0;
    state.subtotal = payload.subtotal ?? 0;
    state.mixMatchDiscount = payload.mixMatchDiscount ?? 0;
    state.payableAmount = payload.payableAmount ?? 0;
};

const cartSlice = createSlice({
    name: 'cart',
    initialState,
    reducers: {
        resetCart: () => initialState,
    },
    extraReducers: (builder) => {
        builder
            // Get cart
            .addCase(getCart.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = '';
            })
            .addCase(getCart.fulfilled, (state, action) => {
                state.isLoading = false;
                updateCartState(state, action.payload);
            })
            .addCase(getCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Add to cart
            .addCase(addToCart.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = '';
            })
            .addCase(addToCart.fulfilled, (state, action) => {
                state.isLoading = false;
                updateCartState(state, action.payload);
            })
            .addCase(addToCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Update quantity
            .addCase(updateCartQuantity.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
            })
            .addCase(updateCartQuantity.fulfilled, (state, action) => {
                state.isLoading = false;
                updateCartState(state, action.payload);
            })
            .addCase(updateCartQuantity.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Remove product
            .addCase(removeFromCart.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
            })
            .addCase(removeFromCart.fulfilled, (state, action) => {
                state.isLoading = false;
                updateCartState(state, action.payload);
            })
            .addCase(removeFromCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Clear cart
            .addCase(clearCart.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
            })
            .addCase(clearCart.fulfilled, (state, action) => {
                state.isLoading = false;
                updateCartState(state, action.payload);
            })
            .addCase(clearCart.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { resetCart } = cartSlice.actions;

export default cartSlice.reducer;
