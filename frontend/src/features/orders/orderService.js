import api from '../../services/api';

const placeOrder = async (orderData) => {
    const response = await api.post('/orders', orderData);
    return response.data;
};

const getMyOrders = async () => {
    const response = await api.get('/orders');
    return response.data;
};

const getOrder = async (id) => {
    const response = await api.get(`/orders/${id}`);
    return response.data;
};

// Cancel an existing order
const cancelOrder = async (id) => {
    const response = await api.patch(`/orders/${id}/cancel`);
    return response.data;
};

const orderService = {
    placeOrder,
    getMyOrders,
    getOrder,
    cancelOrder,
};

export default orderService;