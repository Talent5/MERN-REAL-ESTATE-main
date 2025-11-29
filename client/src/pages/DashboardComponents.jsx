import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Users,
  UserPlus,
  UserMinus,
  UserCheck,
  Shield,
  ShieldAlert,
  ShieldCheck,
  Settings,
  List,
  BarChart,
  PieChart,
  LineChart,
  Calendar,
  Filter,
  Download,
  Trash2,
  Edit,
  CheckCircle,
  XCircle,
  AlertCircle,
  Search
} from 'lucide-react';
import { makeRequest } from '../config/api';

// Admin Users Management Component
export const UsersManagement = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  // Fetch users data
  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await makeRequest(`/api/admin/users?page=${currentPage}&limit=10&search=${searchTerm}&role=${filter === 'all' ? '' : filter}`);
        
        if (!response.ok) {
          throw new Error(response.message || 'Failed to fetch users');
        }

        setUsers(response.data.users || []);
        setTotalPages(response.data.totalPages || 1);
      } catch (err) {
        setError(err.message);
        console.error('Error fetching users:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, [currentPage, searchTerm, filter]);

  // Handle user search
  const handleSearch = (e) => {
    e.preventDefault();
    setCurrentPage(1); // Reset to first page on new search
  };

  // Handle user edit
  const handleEditUser = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  // Handle user delete
  const handleDeleteUser = (user) => {
    setSelectedUser(user);
    setShowDeleteModal(true);
  };

  // Handle user status toggle
  const handleToggleUserStatus = async (userId, currentStatus) => {
    try {
      const response = await makeRequest('/api/admin/users/toggle-status', 'POST', {
        userId,
        active: !currentStatus
      });

      if (!response.ok) {
        throw new Error(response.message || 'Failed to update user status');
      }

      // Update user in the list
      setUsers(users.map(user => 
        user._id === userId ? { ...user, active: !currentStatus } : user
      ));
    } catch (err) {
      console.error('Error toggling user status:', err);
      // Show error toast or notification
    }
  };

  // Handle user role update
  const handleUpdateUserRole = async (userId, newRole) => {
    try {
      const response = await makeRequest('/api/admin/users/update-role', 'POST', {
        userId,
        role: newRole
      });

      if (!response.ok) {
        throw new Error(response.message || 'Failed to update user role');
      }

      // Update user in the list
      setUsers(users.map(user => 
        user._id === userId ? { ...user, role: newRole } : user
      ));

      // Close modal if open
      setShowUserModal(false);
    } catch (err) {
      console.error('Error updating user role:', err);
      // Show error toast or notification
    }
  };

  // Handle confirm delete user
  const handleConfirmDelete = async () => {
    if (!selectedUser) return;

    try {
      const response = await makeRequest(`/api/admin/users/${selectedUser._id}`, 'DELETE');

      if (!response.ok) {
        throw new Error(response.message || 'Failed to delete user');
      }

      // Remove user from the list
      setUsers(users.filter(user => user._id !== selectedUser._id));
      setShowDeleteModal(false);
      setSelectedUser(null);
    } catch (err) {
      console.error('Error deleting user:', err);
      // Show error toast or notification
    }
  };

  // Render loading state
  if (loading && users.length === 0) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2A9D8F]"></div>
      </div>
    );
  }

  // Render error state
  if (error && users.length === 0) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Users</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-md p-6">
      {/* Header with search and filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-800">User Management</h2>
        
        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          {/* Search */}
          <form onSubmit={handleSearch} className="relative w-full sm:w-64">
            <input
              type="text"
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2 pr-10 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
            />
            <button type="submit" className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600">
              <Search className="w-5 h-5" />
            </button>
          </form>
          
          {/* Filter */}
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="landlord">Landlord</option>
            <option value="tenant">Tenant</option>
            <option value="student">Student</option>
          </select>
        </div>
      </div>

      {/* Users Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">User</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Listings</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined Date</th>
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {users.length > 0 ? (
              users.map((user) => (
                <tr key={user._id} className="hover:bg-gray-50">
                  <td className="px-4 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="h-10 w-10 flex-shrink-0">
                        <img className="h-10 w-10 rounded-full object-cover" src={user.avatar} alt={user.username} />
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{user.username}</div>
                        <div className="text-sm text-gray-500">{user.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${getRoleBadgeColor(user.role)}`}>
                      {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap">
                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${user.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {user.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    {user.listingsCount || 0}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(user.createdAt).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEditUser(user)}
                        className="text-blue-600 hover:text-blue-800"
                        title="Edit User"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button 
                        onClick={() => handleToggleUserStatus(user._id, user.active)}
                        className={user.active ? 'text-amber-600 hover:text-amber-800' : 'text-green-600 hover:text-green-800'}
                        title={user.active ? 'Deactivate User' : 'Activate User'}
                      >
                        {user.active ? <XCircle className="w-5 h-5" /> : <CheckCircle className="w-5 h-5" />}
                      </button>
                      <button 
                        onClick={() => handleDeleteUser(user)}
                        className="text-red-600 hover:text-red-800"
                        title="Delete User"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="6" className="px-4 py-8 text-center text-gray-500">
                  No users found matching your criteria
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-between items-center mt-6">
          <div className="text-sm text-gray-500">
            Showing page {currentPage} of {totalPages}
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className={`px-3 py-1 rounded-md ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className={`px-3 py-1 rounded-md ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Next
            </button>
          </div>
        </div>
      )}

      {/* Edit User Modal */}
      {showUserModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Edit User</h3>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Username</label>
              <p className="text-gray-800">{selectedUser.username}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Email</label>
              <p className="text-gray-800">{selectedUser.email}</p>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Role</label>
              <select
                defaultValue={selectedUser.role}
                onChange={(e) => handleUpdateUserRole(selectedUser._id, e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
              >
                <option value="admin">Admin</option>
                <option value="landlord">Landlord</option>
                <option value="tenant">Tenant</option>
                <option value="student">Student</option>
              </select>
            </div>
            
            <div className="mb-4">
              <label className="block text-gray-700 text-sm font-bold mb-2">Status</label>
              <div className="flex items-center">
                <button
                  onClick={() => handleToggleUserStatus(selectedUser._id, selectedUser.active)}
                  className={`px-3 py-1 rounded-md ${selectedUser.active ? 'bg-green-500 text-white' : 'bg-gray-200 text-gray-700'} mr-2`}
                >
                  Active
                </button>
                <button
                  onClick={() => handleToggleUserStatus(selectedUser._id, selectedUser.active)}
                  className={`px-3 py-1 rounded-md ${!selectedUser.active ? 'bg-red-500 text-white' : 'bg-gray-200 text-gray-700'}`}
                >
                  Inactive
                </button>
              </div>
            </div>
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowUserModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => setShowUserModal(false)}
                className="px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Delete User Confirmation Modal */}
      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-xl font-semibold mb-4">Delete User</h3>
            
            <p className="mb-6 text-gray-700">
              Are you sure you want to delete the user <span className="font-semibold">{selectedUser.username}</span>? This action cannot be undone.
            </p>
            
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowDeleteModal(false)}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Helper function to get role badge color
const getRoleBadgeColor = (role) => {
  switch (role) {
    case 'admin':
      return 'bg-purple-100 text-purple-800';
    case 'landlord':
      return 'bg-blue-100 text-blue-800';
    case 'tenant':
      return 'bg-green-100 text-green-800';
    case 'student':
      return 'bg-yellow-100 text-yellow-800';
    default:
      return 'bg-gray-100 text-gray-800';
  }
};

// Admin Dashboard Analytics Component
export const DashboardAnalytics = () => {
  const [stats, setStats] = useState({
    totalUsers: 0,
    activeUsers: 0,
    totalListings: 0,
    activeListings: 0,
    totalInquiries: 0,
    totalApplications: 0,
    usersByRole: {
      admin: 0,
      landlord: 0,
      tenant: 0,
      student: 0
    },
    listingsByType: {
      rent: 0,
      sale: 0
    },
    recentActivity: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [timeRange, setTimeRange] = useState('week'); // week, month, year

  // Fetch analytics data
  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true);
        setError(null);

        const response = await makeRequest(`/api/admin/analytics?timeRange=${timeRange}`);
        
        if (!response.ok) {
          throw new Error(response.message || 'Failed to fetch analytics');
        }

        setStats(response.data || {});
      } catch (err) {
        setError(err.message);
        console.error('Error fetching analytics:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, [timeRange]);

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2A9D8F]"></div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Analytics</h2>
        <p className="text-gray-600 mb-4">{error}</p>
        <button 
          onClick={() => window.location.reload()} 
          className="px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Time Range Selector */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex justify-between items-center">
          <h2 className="text-xl font-semibold text-gray-800">Analytics Overview</h2>
          <div className="flex space-x-2">
            <button
              onClick={() => setTimeRange('week')}
              className={`px-3 py-1 rounded-md ${timeRange === 'week' ? 'bg-[#2A9D8F] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Week
            </button>
            <button
              onClick={() => setTimeRange('month')}
              className={`px-3 py-1 rounded-md ${timeRange === 'month' ? 'bg-[#2A9D8F] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Month
            </button>
            <button
              onClick={() => setTimeRange('year')}
              className={`px-3 py-1 rounded-md ${timeRange === 'year' ? 'bg-[#2A9D8F] text-white' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
            >
              Year
            </button>
            <button
              onClick={() => window.print()}
              className="px-3 py-1 rounded-md bg-gray-200 text-gray-700 hover:bg-gray-300 flex items-center"
              title="Export Report"
            >
              <Download className="w-4 h-4 mr-1" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Users" 
          value={stats.totalUsers} 
          icon={Users} 
          color="bg-blue-500" 
          subtext={`${stats.activeUsers} active`}
        />
        <StatCard 
          title="Total Listings" 
          value={stats.totalListings} 
          icon={List} 
          color="bg-green-500" 
          subtext={`${stats.activeListings} active`}
        />
        <StatCard 
          title="Total Inquiries" 
          value={stats.totalInquiries} 
          icon={MessageSquare} 
          color="bg-purple-500" 
        />
        <StatCard 
          title="Total Applications" 
          value={stats.totalApplications} 
          icon={FileText} 
          color="bg-yellow-500" 
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Users by Role Chart */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Users by Role</h3>
          <div className="flex items-center justify-center h-64">
            <div className="flex items-end space-x-6 h-full">
              {Object.entries(stats.usersByRole).map(([role, count]) => (
                <div key={role} className="flex flex-col items-center">
                  <div 
                    className={`w-16 ${getChartBarColor(role)} rounded-t-md transition-all duration-500 ease-in-out`} 
                    style={{ height: `${(count / Math.max(...Object.values(stats.usersByRole))) * 100}%` }}
                  ></div>
                  <div className="mt-2 text-xs font-medium text-gray-600 capitalize">{role}</div>
                  <div className="text-sm font-semibold">{count}</div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Listings by Type Chart */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Listings by Type</h3>
          <div className="flex items-center justify-center h-64">
            <div className="w-64 h-64 relative">
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center">
                  <div className="text-3xl font-bold">{stats.totalListings}</div>
                  <div className="text-sm text-gray-500">Total Listings</div>
                </div>
              </div>
              <svg viewBox="0 0 100 100" className="w-full h-full transform -rotate-90">
                {/* For Rent */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#3B82F6"
                  strokeWidth="20"
                  strokeDasharray={`${(stats.listingsByType.rent / stats.totalListings) * 251.2} 251.2`}
                  className="transition-all duration-500 ease-in-out"
                />
                {/* For Sale */}
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="transparent"
                  stroke="#10B981"
                  strokeWidth="20"
                  strokeDasharray={`${(stats.listingsByType.sale / stats.totalListings) * 251.2} 251.2`}
                  strokeDashoffset={`-${(stats.listingsByType.rent / stats.totalListings) * 251.2}`}
                  className="transition-all duration-500 ease-in-out"
                />
              </svg>
            </div>
          </div>
          <div className="flex justify-center space-x-6 mt-4">
            <div className="flex items-center">
              <div className="w-4 h-4 bg-blue-500 rounded-full mr-2"></div>
              <span className="text-sm">For Rent ({stats.listingsByType.rent})</span>
            </div>
            <div className="flex items-center">
              <div className="w-4 h-4 bg-green-500 rounded-full mr-2"></div>
              <span className="text-sm">For Sale ({stats.listingsByType.sale})</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Activity</h3>
        
        {stats.recentActivity && stats.recentActivity.length > 0 ? (
          <div className="space-y-4">
            {stats.recentActivity.map((activity, index) => (
              <div key={index} className="flex items-start">
                <div className={`p-2 rounded-lg ${getActivityIconColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-900">{activity.description}</p>
                  <div className="flex items-center mt-1">
                    <Calendar className="w-3 h-3 text-gray-400 mr-1" />
                    <p className="text-xs text-gray-500">{new Date(activity.timestamp).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <p>No recent activity found</p>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to get chart bar color
const getChartBarColor = (role) => {
  switch (role) {
    case 'admin':
      return 'bg-purple-500';
    case 'landlord':
      return 'bg-blue-500';
    case 'tenant':
      return 'bg-green-500';
    case 'student':
      return 'bg-yellow-500';
    default:
      return 'bg-gray-500';
  }
};

// Helper function to get activity icon
const getActivityIcon = (type) => {
  switch (type) {
    case 'user_created':
      return <UserPlus className="w-5 h-5" />;
    case 'user_deleted':
      return <UserMinus className="w-5 h-5" />;
    case 'user_updated':
      return <UserCheck className="w-5 h-5" />;
    case 'listing_created':
      return <Home className="w-5 h-5" />;
    case 'listing_updated':
      return <Edit className="w-5 h-5" />;
    case 'listing_deleted':
      return <Trash2 className="w-5 h-5" />;
    case 'admin_login':
      return <Shield className="w-5 h-5" />;
    case 'security_alert':
      return <ShieldAlert className="w-5 h-5" />;
    case 'security_update':
      return <ShieldCheck className="w-5 h-5" />;
    default:
      return <AlertCircle className="w-5 h-5" />;
  }
};

// Helper function to get activity icon color
const getActivityIconColor = (type) => {
  switch (type) {
    case 'user_created':
      return 'bg-green-100 text-green-600';
    case 'user_deleted':
      return 'bg-red-100 text-red-600';
    case 'user_updated':
      return 'bg-blue-100 text-blue-600';
    case 'listing_created':
      return 'bg-indigo-100 text-indigo-600';
    case 'listing_updated':
      return 'bg-yellow-100 text-yellow-600';
    case 'listing_deleted':
      return 'bg-red-100 text-red-600';
    case 'admin_login':
      return 'bg-purple-100 text-purple-600';
    case 'security_alert':
      return 'bg-orange-100 text-orange-600';
    case 'security_update':
      return 'bg-teal-100 text-teal-600';
    default:
      return 'bg-gray-100 text-gray-600';
  }
};

// Stat Card Component
export const StatCard = ({ title, value, icon: Icon, color, subtext }) => (
  <div className="bg-white rounded-xl shadow-md p-6 border-t-4 border-l-4 border-l-transparent border-t-transparent">
    <div className="flex items-center justify-between">
      <div className="flex items-center">
        <div className={`p-3 rounded-lg ${color.replace('bg-', 'bg-opacity-20 ')} ${color.replace('bg-', 'text-')}`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="ml-4">
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
          {subtext && <p className="text-xs text-gray-500">{subtext}</p>}
        </div>
      </div>
    </div>
  </div>
);