import { Routes, Route } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import Login from '../pages/auth/Login';
import Register from '../pages/auth/Register';
import Home from '../pages/public/Home';
import Rooms from '../pages/public/Rooms';
import RoomDetail from '../pages/public/RoomDetail';
import About from '../pages/public/About';
import Booking from '../pages/guest/Booking';
import Payment from '../pages/guest/Payment';
import Reservations from '../pages/guest/Reservations';
import ReservationDetail from '../pages/guest/ReservationDetail';
import { ProtectedRoute } from './ProtectedRoute';
import AdminDashboard from '../pages/admin/Dashboard';
import AdminRooms from '../pages/admin/Rooms';
import AdminRoomGallery from '../pages/admin/RoomGallery';
import AdminFacilities from '../pages/admin/Facilities';
import AdminReservations from '../pages/admin/Reservations';
import AdminCheckIn from '../pages/admin/CheckIn';
import AdminReports from '../pages/admin/Reports';

export const AppRoutes = () => {
  return (
    <AuthProvider>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Home />} />
        <Route path="/rooms" element={<Rooms />} />
        <Route path="/search" element={<Rooms />} />
        <Route path="/rooms/:id" element={<RoomDetail />} />
        <Route path="/about" element={<About />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Guest Routes */}
        <Route path="/booking/:roomId" element={
          <ProtectedRoute roles={['Guest', 'Admin']}>
            <Booking />
          </ProtectedRoute>
        } />
        <Route path="/payment/:reservationId" element={
          <ProtectedRoute roles={['Guest', 'Admin']}>
            <Payment />
          </ProtectedRoute>
        } />
        <Route path="/reservations" element={
          <ProtectedRoute roles={['Guest', 'Admin']}>
            <Reservations />
          </ProtectedRoute>
        } />
        <Route path="/reservations/:id" element={
          <ProtectedRoute roles={['Guest', 'Admin']}>
            <ReservationDetail />
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin" element={
          <ProtectedRoute roles={['Admin']}>
            <AdminDashboard />
          </ProtectedRoute>
        } />
        <Route path="/admin/rooms" element={
          <ProtectedRoute roles={['Admin']}>
            <AdminRooms />
          </ProtectedRoute>
        } />
        <Route path="/admin/rooms/:id/gallery" element={
          <ProtectedRoute roles={['Admin']}>
            <AdminRoomGallery />
          </ProtectedRoute>
        } />
        <Route path="/admin/facilities" element={
          <ProtectedRoute roles={['Admin']}>
            <AdminFacilities />
          </ProtectedRoute>
        } />
        <Route path="/admin/reservations" element={
          <ProtectedRoute roles={['Admin']}>
            <AdminReservations />
          </ProtectedRoute>
        } />
        <Route path="/admin/checkin" element={
          <ProtectedRoute roles={['Admin']}>
            <AdminCheckIn />
          </ProtectedRoute>
        } />
        <Route path="/admin/reports" element={
          <ProtectedRoute roles={['Admin']}>
            <AdminReports />
          </ProtectedRoute>
        } />
      </Routes>
    </AuthProvider>
  );
};
