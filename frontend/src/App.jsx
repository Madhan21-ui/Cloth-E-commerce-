import { Routes, Route } from "react-router-dom";

// Sneha's Denim public website
import DenimHome from "./pages/DenimHome";
import AboutUs from "./pages/AboutUs";
import OurStore from "./pages/OurStore";
import ContactUs from "./pages/ContactUs";

// Existing e-commerce pages
import Home from "./pages/customer/Home";
import MyCart from "./pages/customer/MyCart";
import MyAccount from "./pages/customer/MyAccount";
import MyProfile from "./pages/customer/MyProfile";
import MyOrders from "./pages/customer/MyOrders";
import MyWishlist from "./pages/customer/MyWishlist";
import MyAddresses from "./pages/customer/MyAddresses";
import Checkout from "./pages/customer/Checkout";
import OrderSuccess from "./pages/customer/OrderSuccess";
import OrderDetails from "./pages/customer/OrderDetails";
import AuthPage from "./pages/customer/AuthPage";
import ProductDetails from "./pages/customer/ProductDetails";
import Shop from "./pages/customer/Shop";
// Admin pages
import AdminCoupons from "./pages/admin/AdminCoupons";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProducts from "./pages/admin/AdminProducts";
import AdminOrders from "./pages/admin/AdminOrders";
import AdminCustomers from "./pages/admin/AdminCustomers";
import AdminInventory from "./pages/admin/AdminInventory";
// Routes and layouts
import MainLayout from "./layouts/MainLayout";
import AdminRoute from "./routes/AdminRoute";
import ProtectedRoute from "./routes/ProtectedRoute";
import GuestRoute from "./routes/GuestRoute";

function App() {
  return (
    <Routes>
      {/* Sneha's Denim - main brand website */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<DenimHome />} />
        <Route path="/denim" element={<DenimHome />} />
        <Route path="/about-us" element={<AboutUs />} />
        <Route path="/our-store" element={<OurStore />} />
        <Route path="/contact-us" element={<ContactUs />} />
      </Route>

      {/* Existing shopping homepage keeps its own header and footer */}
      <Route path="/shop" element={<Home />} />
      <Route path="/shop/:department" element={<Shop />} />
      <Route path="/product/:productId" element={<ProductDetails />} />
      {/* Guest-only pages */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<AuthPage />} />
        <Route path="/register" element={<AuthPage />} />
      </Route>

      {/* Admin pages */}
      <Route element={<AdminRoute />}>
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<AdminDashboard />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="orders" element={<AdminOrders />} />
          <Route path="coupons" element={<AdminCoupons />} />
          <Route path="customers" element={<AdminCustomers />} />
          <Route path="inventory" element={<AdminInventory />} />
        </Route>
      </Route>

      {/* Protected customer pages */}
      <Route element={<ProtectedRoute />}>
        <Route path="/my-account" element={<MyAccount />} />
        <Route path="/my-profile" element={<MyProfile />} />
        <Route path="/my-orders" element={<MyOrders />} />
        <Route path="/my-orders/:orderId" element={<OrderDetails />} />
        <Route path="/my-wishlist" element={<MyWishlist />} />
        <Route path="/my-addresses" element={<MyAddresses />} />
        <Route path="/my-cart" element={<MyCart />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/order-success" element={<OrderSuccess />} />
      </Route>
    </Routes>
  );
}

export default App;
