
import { Navigate, Outlet } from 'react-router-dom';
import { useSelector } from 'react-redux';

function GuestRoute() {
    const { token } = useSelector((state) => state.auth);

    if (token) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}

export default GuestRoute;
