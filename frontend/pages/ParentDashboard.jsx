import React, { useEffect, useState } from 'react';
import axios from 'axios';
import DashboardLayout from '../components/dashboard/DashboardLayout';
import QuickStatsCard from '../components/dashboard/StatsCard';
import { User, Activity, FileText } from 'lucide-react';
import config from '../src/config';
import { useAuth } from '../src/context/AuthContext';

const ParentDashboard = () => {
    const { user } = useAuth();
    const [children, setChildren] = useState([]);
    const [stats, setStats] = useState({ notices: 0, events: 0 });

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch basic stats
                const statsRes = await axios.get(`${config.API_URL}/api/parent/dashboard-stats`);
                setStats(statsRes.data);

                // Fetch linked children
                const childrenRes = await axios.get(`${config.API_URL}/api/parent/my-children`);
                setChildren(childrenRes.data);
            } catch (e) {
                console.error("Failed to load parent data", e);
            }
        };
        fetchData();
    }, []);

    // ... (existing code)

    const [showPasswordModal, setShowPasswordModal] = useState(false);
    const [passwordData, setPasswordData] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
    const [message, setMessage] = useState({ type: '', text: '' });

    const handlePasswordChange = async (e) => {
        e.preventDefault();
        setMessage({ type: '', text: '' });

        if (passwordData.newPassword !== passwordData.confirmPassword) {
            setMessage({ type: 'error', text: 'New passwords do not match' });
            return;
        }

        try {
            await axios.put(
                `${config.API_URL}/api/auth/change-password`,
                { currentPassword: passwordData.currentPassword, newPassword: passwordData.newPassword },
                { headers: { Authorization: `Bearer ${localStorage.getItem('token')}` } } // Assuming token is in localStorage
            );
            setMessage({ type: 'success', text: 'Password updated successfully!' });
            setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
            setTimeout(() => setShowPasswordModal(false), 2000);
        } catch (error) {
            setMessage({ type: 'error', text: error.response?.data?.message || 'Failed to update password' });
        }
    };

    return (
        <DashboardLayout user={user} title="Parent Portal" subtitle="View your child's progress">
            {/* Header Actions */}
            <div className="flex justify-end mb-6">
                <button
                    onClick={() => setShowPasswordModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition"
                >
                    Change Password
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                {/* ... (existing stats cards) ... */}
                <QuickStatsCard
                    title="Children Linked"
                    description="Active profiles"
                    icon={<User size={24} className="text-gray-800" />}
                    status={children.length}
                    statusColor="text-blue-600 font-bold text-xl"
                />
                <QuickStatsCard
                    title="School Notices"
                    description="Recent updates"
                    icon={<FileText size={24} className="text-gray-800" />}
                    status={stats.notices}
                    statusColor="text-orange-600 font-bold text-xl"
                />
                <QuickStatsCard
                    title="Events"
                    description="Upcoming"
                    icon={<Activity size={24} className="text-gray-800" />}
                    status={stats.events}
                    statusColor="text-green-600 font-bold text-xl"
                />
            </div>

            <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 min-h-[400px]">
                <h3 className="text-xl font-bold text-gray-800 mb-6">My Children</h3>
                <div className="grid gap-6">
                    {children.length === 0 ? (
                        <p className="text-gray-500 italic">No children linked yet. Please contact the school.</p>
                    ) : (
                        children.map((child) => (
                            <div key={child._id} className="border border-gray-200 rounded-xl p-4 flex items-center justify-between hover:bg-gray-50 transition">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold text-lg">
                                        {child.name.charAt(0)}
                                    </div>
                                    <div>
                                        <h4 className="font-bold text-gray-800">{child.name}</h4>
                                        <p className="text-sm text-gray-500">Class: {child.classSection} | Roll: {child.rollNumber}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${child.status === 'Present' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                        {child.status}
                                    </span>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            {/* Change Password Modal */}
            {showPasswordModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
                        <h3 className="text-lg font-bold text-gray-800 mb-4">Change Password</h3>

                        {message.text && (
                            <div className={`p-3 rounded-lg mb-4 text-sm ${message.type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                                {message.text}
                            </div>
                        )}

                        <form onSubmit={handlePasswordChange} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Current Password</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={passwordData.currentPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, currentPassword: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">New Password</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={passwordData.newPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, newPassword: e.target.value })}
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Confirm New Password</label>
                                <input
                                    type="password"
                                    required
                                    className="w-full border border-gray-300 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
                                    value={passwordData.confirmPassword}
                                    onChange={(e) => setPasswordData({ ...passwordData, confirmPassword: e.target.value })}
                                />
                            </div>

                            <div className="flex gap-3 justify-end mt-6">
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="submit"
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                                >
                                    Update Password
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </DashboardLayout>
    );
};

export default ParentDashboard;
