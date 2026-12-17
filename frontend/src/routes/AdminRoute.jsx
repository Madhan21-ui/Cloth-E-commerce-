
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

function AdminRoute() {
    const { token, user } = useSelector((state) => state.auth);

    if (!token) {
        return <Navigate to="/login" replace />;
    }

    if (user?.role?.toUpperCase() !== 'ADMIN') {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default AdminRoute;
