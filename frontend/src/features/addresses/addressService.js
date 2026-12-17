
import api from '../../services/api';

const getAddresses = async () => {
    const response = await api.get('/addresses');
    return response.data;
};

const addAddress = async (addressData) => {
    const response = await api.post('/addresses', addressData);
    return response.data;
};

const deleteAddress = async (id) => {
    await api.delete(`/addresses/${id}`);
};

const setDefaultAddress = async (id) => {
    const response = await api.patch(`/addresses/${id}/default`);
    return response.data;
};

const addressService = {
    getAddresses,
    addAddress,
    deleteAddress,
    setDefaultAddress,
};

export default addressService;
