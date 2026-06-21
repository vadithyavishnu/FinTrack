import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../components/common/ProtectedRoute';

// Auth
import Login from '../pages/auth/Login';

// Admin
import AdminDashboard from '../pages/admin/AdminDashboard';
import ManageOwners from '../pages/admin/ManageOwners';
import ManageViewers from '../pages/admin/ManageViewers';
import Analytics from '../pages/admin/Analytics';

// Owner
import OwnerDashboard from '../pages/owner/OwnerDashboard';
import ManageCustomers from '../pages/owner/ManageCustomers';
import AddPayment from '../pages/owner/AddPayment';
import AddExpense from '../pages/owner/AddExpense';
import FinanceOverview from '../pages/owner/FinanceOverview';
import OwnerAnalytics from '../pages/owner/OwnerAnalytics';

// Viewer
import ViewerDashboard from '../pages/viewer/ViewerDashboard';
import PaymentHistory from '../pages/viewer/PaymentHistory';
import Notices from '../pages/viewer/Notices';

// Other
import NotFound from '../pages/NotFound';

const AppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/login" element={<Login />} />
    <Route path="/" element={<Navigate to="/login" replace />} />

    {/* Admin routes */}
    <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
    <Route path="/admin/owners" element={<ProtectedRoute roles={['admin']}><ManageOwners /></ProtectedRoute>} />
    <Route path="/admin/viewers" element={<ProtectedRoute roles={['admin']}><ManageViewers /></ProtectedRoute>} />
    <Route path="/admin/analytics" element={<ProtectedRoute roles={['admin']}><Analytics /></ProtectedRoute>} />

    {/* Owner routes */}
    <Route path="/owner" element={<ProtectedRoute roles={['owner']}><OwnerDashboard /></ProtectedRoute>} />
    <Route path="/owner/customers" element={<ProtectedRoute roles={['owner']}><ManageCustomers /></ProtectedRoute>} />
    <Route path="/owner/payments" element={<ProtectedRoute roles={['owner']}><AddPayment /></ProtectedRoute>} />
    <Route path="/owner/expenses" element={<ProtectedRoute roles={['owner']}><AddExpense /></ProtectedRoute>} />
    <Route path="/owner/finance" element={<ProtectedRoute roles={['owner']}><FinanceOverview /></ProtectedRoute>} />
    <Route path="/owner/analytics" element={<ProtectedRoute roles={['owner']}><OwnerAnalytics /></ProtectedRoute>} />

    {/* Viewer routes */}
    <Route path="/viewer" element={<ProtectedRoute roles={['viewer']}><ViewerDashboard /></ProtectedRoute>} />
    <Route path="/viewer/payments" element={<ProtectedRoute roles={['viewer']}><PaymentHistory /></ProtectedRoute>} />
    <Route path="/viewer/notices" element={<ProtectedRoute roles={['viewer']}><Notices /></ProtectedRoute>} />

    {/* 404 */}
    <Route path="*" element={<NotFound />} />
  </Routes>
);

export default AppRoutes;
