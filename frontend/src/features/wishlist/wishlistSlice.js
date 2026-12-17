
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import wishlistService from './wishlistService';

// Fetch wishlist
export const getWishlist = createAsyncThunk(
    'wishlist/getWishlist',
    async (_, thunkAPI) => {
        try {
            return await wishlistService.getWishlist();
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to load wishlist'
            );
        }
    }
);

// Add product to wishlist
export const addToWishlist = createAsyncThunk(
    'wishlist/addToWishlist',
    async (productId, thunkAPI) => {
        try {
            return await wishlistService.addToWishlist(productId);
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to add product'
            );
        }
    }
);

// Remove product from wishlist
export const removeFromWishlist = createAsyncThunk(
    'wishlist/removeFromWishlist',
    async (id, thunkAPI) => {
        try {
            await wishlistService.removeFromWishlist(id);
            return id;
        } catch (error) {
            return thunkAPI.rejectWithValue(
                error.response?.data?.message || 'Failed to remove product'
            );
        }
    }
);

const wishlistSlice = createSlice({
    name: 'wishlist',

    initialState: {
        items: [],
        isLoading: false,
        isError: false,
        message: '',
    },

    reducers: {
        clearWishlist: (state) => {
            state.items = [];
            state.isLoading = false;
            state.isError = false;
            state.message = '';
        },
    },

    extraReducers: (builder) => {
        builder
            // Fetch wishlist
            .addCase(getWishlist.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = '';
            })
            .addCase(getWishlist.fulfilled, (state, action) => {
                state.isLoading = false;
                state.items = action.payload;
            })
            .addCase(getWishlist.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Add product
            .addCase(addToWishlist.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = '';
            })
            .addCase(addToWishlist.fulfilled, (state, action) => {
                state.isLoading = false;
                state.items.unshift(action.payload);
            })
            .addCase(addToWishlist.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            })

            // Remove product
            .addCase(removeFromWishlist.pending, (state) => {
                state.isLoading = true;
                state.isError = false;
                state.message = '';
            })
            .addCase(removeFromWishlist.fulfilled, (state, action) => {
                state.isLoading = false;
                state.items = state.items.filter(
                    (item) => item.id !== action.payload
                );
            })
            .addCase(removeFromWishlist.rejected, (state, action) => {
                state.isLoading = false;
                state.isError = true;
                state.message = action.payload;
            });
    },
});

export const { clearWishlist } = wishlistSlice.actions;

export default wishlistSlice.reducer;
