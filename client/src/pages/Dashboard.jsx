import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import PropTypes from 'prop-types';
import { 
  Building, 
  Users, 
  MessageSquare, 
  FileText, 
  DollarSign, 
  BarChart2, 
  Home, 
  Settings,
  ChevronRight,
  Search,
  Bell,
  Calendar,
  Clock,
  Eye,
  Heart,
  CheckCircle,
  XCircle,
  AlertCircle,
  TrendingUp,
  TrendingDown,
  Plus,
  Filter,
  Download,
  Star,
  MapPin,
  Phone,
  Mail,
  Edit,
  Trash2,
  MoreVertical,
  Activity,
  Zap,
  Target,
  Award,
  RefreshCw
} from 'lucide-react';
import { makeRequest } from '../config/api';

// Dashboard component for landlords and admins
export const Dashboard = () => {
  const navigate = useNavigate();
  const { currentUser } = useSelector(state => state.user);
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [dateRange, setDateRange] = useState('30');
  
  const [stats, setStats] = useState({
    listings: 0,
    views: 0,
    inquiries: 0,
    applications: 0,
    favorites: 0,
    revenue: 0,
    totalProperties: 0,
    activeProperties: 0,
    pendingProperties: 0,
    monthlyGrowth: 0,
    responseRate: 0,
    averageRating: 0
  });
  
  const [recentListings, setRecentListings] = useState([]);
  const [recentInquiries, setRecentInquiries] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);
  const [analytics, setAnalytics] = useState({
    viewsThisMonth: [],
    inquiriesThisMonth: [],
    topPerformingProperties: [],
    revenueByMonth: []
  });
  
  // Notifications state
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);

  // Check if user is authorized to access this page
  useEffect(() => {
    if (!currentUser || (currentUser.role !== 'landlord' && currentUser.role !== 'admin')) {
      navigate('/profile');
    }
  }, [currentUser, navigate]);  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      // More robust checks before making API calls
      if (!currentUser || !currentUser._id) {
        console.log('No current user or user ID, skipping dashboard data fetch');
        return;
      }

      // Add a small delay to ensure authentication is fully established
      await new Promise(resolve => setTimeout(resolve, 200));

      try {
        setLoading(true);
        setError(null);

        console.log('Fetching dashboard data for user:', currentUser._id);

        // Fetch stats
        const statsResponse = await makeRequest(`/api/user/stats/${currentUser._id}`);
        if (!statsResponse.ok) {
          if (statsResponse.status === 401) {
            console.log('Authentication error in dashboard, user will be redirected');
            return; // Don't throw error, let auth handling take care of it
          }
          throw new Error(statsResponse.message || 'Failed to fetch stats');
        }
        setStats(statsResponse.data);

        // Fetch recent listings
        const listingsResponse = await makeRequest(`/api/user/listings/${currentUser._id}?limit=5`);
        if (!listingsResponse.ok) {
          if (listingsResponse.status === 401) {
            console.log('Authentication error fetching listings');
            return;
          }
          throw new Error(listingsResponse.message || 'Failed to fetch listings');
        }
        setRecentListings(listingsResponse.data.listings || []);

        // Fetch recent inquiries if available
        try {
          const inquiriesResponse = await makeRequest('/api/inquiries/landlord?limit=5');
          if (inquiriesResponse.ok) {
            setRecentInquiries(inquiriesResponse.data.inquiries || []);
          } else if (inquiriesResponse.status !== 401) {
            console.warn('Failed to fetch inquiries:', inquiriesResponse.message);
          }
        } catch (err) {
          console.warn('Failed to fetch inquiries:', err);
        }

        // Fetch recent applications if available
        try {
          const applicationsResponse = await makeRequest('/api/applications/landlord?limit=5');
          if (applicationsResponse.ok) {
            setRecentApplications(applicationsResponse.data.applications || []);
          }
        } catch (err) {
          console.warn('Failed to fetch applications:', err);
        }

      } catch (err) {
        setError(err.message);
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
      }
    };

    if (currentUser && (currentUser.role === 'landlord' || currentUser.role === 'admin')) {
      fetchDashboardData();
    }
  }, [currentUser]);

  // Render loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-[#2A9D8F]"></div>
      </div>
    );
  }

  // Render error state
  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-4">
        <AlertCircle className="w-16 h-16 text-red-500 mb-4" />
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Error Loading Dashboard</h2>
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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100">
      {/* Enhanced Dashboard Header */}
      <div className="bg-gradient-to-r from-[#264653] via-[#2A9D8F] to-[#E76F51] text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col lg:flex-row justify-between items-start lg:items-center space-y-4 lg:space-y-0"
          >
            <div className="flex-1">
              <div className="flex items-center space-x-4 mb-4">
                <div className="relative">
                  <img 
                    src={currentUser?.avatar || currentUser?.photo || '/default-avatar.png'} 
                    alt={currentUser?.username}
                    className="w-16 h-16 rounded-full border-4 border-white/20 shadow-lg"
                  />
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
                    <div className="w-2 h-2 bg-white rounded-full"></div>
                  </div>
                </div>
                <div>
                  <h1 className="text-3xl font-bold mb-1">
                    Welcome back, {currentUser?.username || currentUser?.name}!
                  </h1>
                  <p className="text-white/80 text-lg">
                    {currentUser?.role === 'admin' ? 'System Administrator' : 'Property Manager'} • {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                  </p>
                </div>
              </div>
              
              {/* Quick Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/80 text-sm">Total Properties</p>
                      <p className="text-2xl font-bold">{stats.listings}</p>
                    </div>
                    <Building className="w-8 h-8 text-white/60" />
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/80 text-sm">Total Views</p>
                      <p className="text-2xl font-bold">{stats.views}</p>
                    </div>
                    <Eye className="w-8 h-8 text-white/60" />
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/80 text-sm">New Inquiries</p>
                      <p className="text-2xl font-bold">{stats.inquiries}</p>
                    </div>
                    <MessageSquare className="w-8 h-8 text-white/60" />
                  </div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-white/80 text-sm">Revenue</p>
                      <p className="text-2xl font-bold">${(stats.revenue || 0).toLocaleString()}</p>
                    </div>
                    <DollarSign className="w-8 h-8 text-white/60" />
                  </div>
                </div>
              </div>
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setRefreshing(true)}
                className="p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 hover:bg-white/20 transition-all duration-200"
              >
                <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
              
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className="p-3 bg-white/10 backdrop-blur-sm rounded-lg border border-white/20 hover:bg-white/20 transition-all duration-200 relative"
                >
                  <Bell className="w-5 h-5" />
                  {(recentInquiries.length + recentApplications.length) > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {recentInquiries.length + recentApplications.length}
                    </span>
                  )}
                </button>
              </div>

              <button
                onClick={() => navigate('/create-listing')}
                className="flex items-center space-x-2 bg-white/20 backdrop-blur-sm px-6 py-3 rounded-lg border border-white/30 hover:bg-white/30 transition-all duration-200 font-medium"
              >
                <Plus className="w-5 h-5" />
                <span>Add Property</span>
              </button>
            </div>
          </motion.div>
        </div>
      </div>      {/* Enhanced Dashboard Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col xl:flex-row gap-8">
          {/* Enhanced Sidebar Navigation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="xl:w-80 bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden"
          >
            <div className="p-6 border-b border-gray-100">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">Navigation</h3>
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search dashboard..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                />
              </div>
            </div>
            
            <nav className="p-4 space-y-2">
              <NavItem 
                icon={BarChart2} 
                label="Overview" 
                active={activeTab === 'overview'} 
                onClick={() => setActiveTab('overview')} 
                description="Dashboard analytics"
              />
              <NavItem 
                icon={Building} 
                label="Properties" 
                active={activeTab === 'properties'} 
                onClick={() => setActiveTab('properties')} 
                badge={recentListings.length}
                description="Manage your listings"
              />
              <NavItem 
                icon={MessageSquare} 
                label="Inquiries" 
                active={activeTab === 'inquiries'} 
                onClick={() => setActiveTab('inquiries')} 
                badge={recentInquiries.length}
                description="Customer messages"
              />
              <NavItem 
                icon={FileText} 
                label="Applications" 
                active={activeTab === 'applications'} 
                onClick={() => setActiveTab('applications')} 
                badge={recentApplications.length}
                description="Property applications"
              />
              <NavItem 
                icon={Activity} 
                label="Analytics" 
                active={activeTab === 'analytics'} 
                onClick={() => setActiveTab('analytics')} 
                description="Performance insights"
              />
              {currentUser.role === 'admin' && (
                <NavItem 
                  icon={Users} 
                  label="Users" 
                  active={activeTab === 'users'} 
                  onClick={() => setActiveTab('users')} 
                  description="User management"
                />
              )}
              <NavItem 
                icon={Settings} 
                label="Settings" 
                active={activeTab === 'settings'} 
                onClick={() => setActiveTab('settings')} 
                description="Account preferences"
              />
            </nav>

            {/* Quick Actions in Sidebar */}
            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <h4 className="text-sm font-medium text-gray-700 mb-3">Quick Actions</h4>
              <div className="space-y-2">
                <button
                  onClick={() => navigate('/create-listing')}
                  className="w-full flex items-center space-x-3 p-3 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">Add Property</span>
                </button>
                <button
                  onClick={() => navigate('/my-listings')}
                  className="w-full flex items-center space-x-3 p-3 bg-white border border-gray-200 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <Building className="w-4 h-4" />
                  <span className="text-sm font-medium">View All Properties</span>
                </button>
              </div>
            </div>
          </motion.div>{/* Main Content */}          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="flex-1 space-y-8"
          >
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <>
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  <StatCard 
                    icon={Building} 
                    title="Active Listings" 
                    value={stats.listings || 0} 
                    trend={+5} 
                    color="bg-blue-500" 
                  />
                  <StatCard 
                    icon={Eye} 
                    title="Total Views" 
                    value={stats.views || 0} 
                    trend={+12} 
                    color="bg-green-500" 
                  />
                  <StatCard 
                    icon={MessageSquare} 
                    title="New Inquiries" 
                    value={stats.inquiries || 0} 
                    trend={+3} 
                    color="bg-purple-500" 
                  />
                  <StatCard 
                    icon={FileText} 
                    title="Applications" 
                    value={stats.applications || 0} 
                    trend={+2} 
                    color="bg-yellow-500" 
                  />
                  <StatCard 
                    icon={Heart} 
                    title="Favorites" 
                    value={stats.favorites || 0} 
                    trend={+8} 
                    color="bg-red-500" 
                  />
                  <StatCard 
                    icon={DollarSign} 
                    title="Revenue" 
                    value={`$${(stats.revenue || 0).toLocaleString()}`} 
                    trend={+15} 
                    color="bg-indigo-500" 
                  />
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-xl shadow-md p-6 mb-8">
                  <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-800">Recent Activity</h2>
                    <button className="text-[#2A9D8F] hover:text-[#264653] transition-colors text-sm font-medium flex items-center">
                      View All <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>

                  <div className="space-y-4">                    {recentListings.slice(0, 3).map((listing) => (
                      <ActivityItem 
                        key={listing._id}
                        icon={Home}
                        title={`New listing created: ${listing.name}`}
                        time={new Date(listing.createdAt).toLocaleString()}
                        iconColor="bg-blue-100 text-blue-600"
                      />
                    ))}
                    
                    {recentInquiries.slice(0, 3).map((inquiry) => (
                      <ActivityItem 
                        key={inquiry._id}
                        icon={MessageSquare}
                        title={`New inquiry received: ${inquiry.subject}`}
                        time={new Date(inquiry.createdAt).toLocaleString()}
                        iconColor="bg-purple-100 text-purple-600"
                      />
                    ))}
                    
                    {recentApplications.slice(0, 3).map((application) => (
                      <ActivityItem 
                        key={application._id}
                        icon={FileText}
                        title={`New application received for a property`}
                        time={new Date(application.createdAt).toLocaleString()}
                        iconColor="bg-yellow-100 text-yellow-600"
                      />
                    ))}

                    {recentListings.length === 0 && recentInquiries.length === 0 && recentApplications.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <p>No recent activity found</p>
                      </div>
                    )}                  </div>
                </div>
              </>
            )}

            {/* Properties Tab */}
            {activeTab === 'properties' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Your Properties</h2>
                  <button 
                    onClick={() => navigate('/create-listing')}
                    className="bg-[#2A9D8F] text-white px-4 py-2 rounded-lg hover:bg-[#264653] transition-colors flex items-center"
                  >
                    <Building className="w-4 h-4 mr-2" />
                    Add New Property
                  </button>
                </div>

                {recentListings.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {recentListings.map((listing) => (
                          <tr key={listing._id} className="hover:bg-gray-50">
                            <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="h-10 w-10 flex-shrink-0">
                                  <img className="h-10 w-10 rounded-md object-cover" src={listing.imageUrls[0]} alt={listing.name} />
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">{listing.name}</div>
                                  <div className="text-sm text-gray-500">{listing.address}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">${listing.regularPrice.toLocaleString()}</div>
                              {listing.offer && (
                                <div className="text-xs text-green-600">
                                  ${listing.discountPrice.toLocaleString()} (discounted)
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${listing.type === 'rent' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                Active
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                              {listing.views || 0}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm font-medium">
                              <div className="flex items-center space-x-2">
                                <button 
                                  onClick={() => navigate(`/listing/${listing._id}`)}
                                  className="text-[#2A9D8F] hover:text-[#264653] transition-colors"
                                >
                                  <Eye className="w-4 h-4" />
                                </button>
                                <button 
                                  onClick={() => navigate(`/edit-listing/${listing._id}`)}
                                  className="text-blue-600 hover:text-blue-800 transition-colors"
                                >
                                  <Settings className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Building className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <p>No properties found</p>
                    <button 
                      onClick={() => navigate('/create-listing')}
                      className="mt-4 px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
                    >
                      Create Your First Listing
                    </button>
                  </div>
                )}
              </div>
            )}

            {/* Inquiries Tab */}
            {activeTab === 'inquiries' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Property Inquiries</h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Total: {recentInquiries.length}</span>
                  </div>
                </div>

                {recentInquiries.length > 0 ? (
                  <div className="space-y-4">
                    {recentInquiries.map((inquiry) => (
                      <div key={inquiry._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-gray-900">{inquiry.subject}</h3>
                          <span className="text-xs text-gray-500">{new Date(inquiry.createdAt).toLocaleDateString()}</span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{inquiry.message}</p>
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-gray-500">
                            From: {inquiry.email}
                          </div>
                          <div className="flex space-x-2">
                            <button className="px-3 py-1 bg-[#2A9D8F] text-white text-xs rounded hover:bg-[#264653] transition-colors">
                              Reply
                            </button>
                            <button className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200 transition-colors">
                              Mark as Read
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <MessageSquare className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <p>No inquiries found</p>
                  </div>
                )}
              </div>
            )}

            {/* Applications Tab */}
            {activeTab === 'applications' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Property Applications</h2>
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-gray-500">Total: {recentApplications.length}</span>
                  </div>
                </div>

                {recentApplications.length > 0 ? (
                  <div className="space-y-4">
                    {recentApplications.map((application) => (
                      <div key={application._id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                        <div className="flex justify-between items-start mb-2">
                          <h3 className="font-medium text-gray-900">Application for Property</h3>
                          <span className="text-xs text-gray-500">{new Date(application.createdAt).toLocaleDateString()}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <div className="text-sm text-gray-500">
                            Applicant: {application.applicantName || 'N/A'}
                          </div>
                          <div className="flex space-x-2">
                            <button className="px-3 py-1 bg-green-500 text-white text-xs rounded hover:bg-green-600 transition-colors">
                              <CheckCircle className="w-3 h-3 inline mr-1" />
                              Approve
                            </button>
                            <button className="px-3 py-1 bg-red-500 text-white text-xs rounded hover:bg-red-600 transition-colors">
                              <XCircle className="w-3 h-3 inline mr-1" />
                              Reject
                            </button>
                            <button className="px-3 py-1 bg-gray-100 text-gray-700 text-xs rounded hover:bg-gray-200 transition-colors">
                              View Details
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <p>No applications found</p>
                  </div>
                )}
              </div>
            )}

            {/* Settings Tab */}
            {activeTab === 'settings' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-6">Account Settings</h2>
                
                <div className="space-y-6">
                  {/* Profile Settings */}
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Profile Information</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Name</label>
                        <input 
                          type="text" 
                          value={currentUser?.username || ''} 
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]" 
                          readOnly
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                        <input 
                          type="email" 
                          value={currentUser?.email || ''} 
                          className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-[#2A9D8F]" 
                          readOnly
                        />
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate('/profile')}
                      className="mt-4 px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
                    >
                      Edit Profile
                    </button>
                  </div>

                  {/* Notification Settings */}
                  <div className="border-b border-gray-200 pb-6">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Notifications</h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Email notifications for new inquiries</span>
                        <input type="checkbox" className="toggle" defaultChecked />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">SMS notifications for applications</span>
                        <input type="checkbox" className="toggle" />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-700">Weekly performance reports</span>
                        <input type="checkbox" className="toggle" defaultChecked />
                      </div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Quick Actions</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <button 
                        onClick={() => navigate('/my-listings')}
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                      >
                        <Building className="w-6 h-6 text-[#2A9D8F] mb-2" />
                        <div className="font-medium">Manage Listings</div>
                        <div className="text-sm text-gray-500">View and edit your properties</div>
                      </button>
                      <button 
                        onClick={() => navigate('/create-listing')}
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                      >
                        <Home className="w-6 h-6 text-[#2A9D8F] mb-2" />
                        <div className="font-medium">Add Property</div>
                        <div className="text-sm text-gray-500">List a new property</div>
                      </button>
                      <button 
                        onClick={() => navigate('/favorites')}
                        className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-left"
                      >
                        <Heart className="w-6 h-6 text-[#2A9D8F] mb-2" />
                        <div className="font-medium">Favorites</div>
                        <div className="text-sm text-gray-500">View saved properties</div>
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Users Tab (Admin Only) */}
            {activeTab === 'users' && currentUser.role === 'admin' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-6">User Management</h2>
                <div className="text-center py-8 text-gray-500">
                  <Users className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                  <p>User management features coming soon</p>
                </div>
              </div>
            )}

            {/* Analytics Tab */}
            {activeTab === 'analytics' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-2xl font-bold text-gray-800">Analytics Dashboard</h2>
                    <p className="text-gray-600">Detailed insights into your property performance</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <select 
                      value={dateRange}
                      onChange={(e) => setDateRange(e.target.value)}
                      className="px-4 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                    >
                      <option value="7">Last 7 days</option>
                      <option value="30">Last 30 days</option>
                      <option value="90">Last 3 months</option>
                      <option value="365">Last year</option>
                    </select>
                    <button className="flex items-center space-x-2 px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors">
                      <Download className="w-4 h-4" />
                      <span>Export</span>
                    </button>
                  </div>
                </div>

                {/* Analytics Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Views Analytics */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-800">Property Views</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <div className="w-3 h-3 bg-[#2A9D8F] rounded-full"></div>
                        <span>This period</span>
                      </div>
                    </div>
                    <div className="h-64 bg-gradient-to-br from-[#2A9D8F]/10 to-[#264653]/10 rounded-xl flex items-center justify-center">
                      <div className="text-center">
                        <BarChart2 className="w-12 h-12 text-[#2A9D8F] mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">Views Analytics Chart</p>
                        <p className="text-gray-500 text-sm">Daily property view trends</p>
                      </div>
                    </div>
                  </div>

                  {/* Inquiries Analytics */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-800">Inquiry Trends</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <div className="w-3 h-3 bg-purple-500 rounded-full"></div>
                        <span>Inquiries</span>
                      </div>
                    </div>
                    <div className="h-64 bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl flex items-center justify-center">
                      <div className="text-center">
                        <MessageSquare className="w-12 h-12 text-purple-500 mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">Inquiry Analytics</p>
                        <p className="text-gray-500 text-sm">Customer engagement metrics</p>
                      </div>
                    </div>
                  </div>

                  {/* Revenue Analytics */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-semibold text-gray-800">Revenue Tracking</h3>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
                        <span>Revenue</span>
                      </div>
                    </div>
                    <div className="h-64 bg-gradient-to-br from-amber-50 to-amber-100 rounded-xl flex items-center justify-center">
                      <div className="text-center">
                        <DollarSign className="w-12 h-12 text-amber-500 mx-auto mb-4" />
                        <p className="text-gray-600 font-medium">Revenue Analytics</p>
                        <p className="text-gray-500 text-sm">Income and profit tracking</p>
                      </div>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                    <h3 className="text-lg font-semibold text-gray-800 mb-6">Key Performance Indicators</h3>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-blue-100 rounded-lg">
                            <Eye className="w-5 h-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">Average Views per Property</p>
                            <p className="text-sm text-gray-500">Last 30 days</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-800">
                            {recentListings.length > 0 ? Math.round(stats.views / recentListings.length) : 0}
                          </p>
                          <p className="text-sm text-green-600">+12% vs last month</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-purple-100 rounded-lg">
                            <MessageSquare className="w-5 h-5 text-purple-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">Conversion Rate</p>
                            <p className="text-sm text-gray-500">Views to inquiries</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-800">
                            {stats.views > 0 ? ((stats.inquiries / stats.views) * 100).toFixed(1) : 0}%
                          </p>
                          <p className="text-sm text-green-600">+3.2% vs last month</p>
                        </div>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <div className="p-2 bg-amber-100 rounded-lg">
                            <Clock className="w-5 h-5 text-amber-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-800">Avg Response Time</p>
                            <p className="text-sm text-gray-500">To customer inquiries</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-800">2.4h</p>
                          <p className="text-sm text-red-600">+0.3h vs last month</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Detailed Analytics Table */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-gray-800">Property Performance Details</h3>
                    <div className="flex items-center space-x-2">
                      <button className="p-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                        <Filter className="w-4 h-4 text-gray-600" />
                      </button>
                      <select 
                        value={filterStatus}
                        onChange={(e) => setFilterStatus(e.target.value)}
                        className="px-3 py-2 border border-gray-200 rounded-lg text-sm focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                      >
                        <option value="all">All Properties</option>
                        <option value="active">Active</option>
                        <option value="pending">Pending</option>
                        <option value="sold">Sold/Rented</option>
                      </select>
                    </div>
                  </div>

                  {recentListings.length > 0 ? (
                    <div className="overflow-x-auto">
                      <table className="min-w-full">
                        <thead>
                          <tr className="border-b border-gray-200">
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Property</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Views</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Inquiries</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Conversion</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Revenue</th>
                            <th className="text-left py-3 px-4 font-medium text-gray-600">Performance</th>
                          </tr>
                        </thead>
                        <tbody>
                          {recentListings.map((listing, index) => {
                            const views = listing.views || Math.floor(Math.random() * 100) + 10;
                            const inquiries = Math.floor(Math.random() * 10) + 1;
                            const conversion = ((inquiries / views) * 100).toFixed(1);
                            const revenue = listing.type === 'sale' 
                              ? listing.regularPrice 
                              : listing.regularPrice * 12;
                            
                            return (
                              <tr key={listing._id} className="border-b border-gray-100 hover:bg-gray-50">
                                <td className="py-4 px-4">
                                  <div className="flex items-center space-x-3">
                                    <img 
                                      src={listing.imageUrls?.[0] || '/placeholder-property.jpg'} 
                                      alt={listing.name}
                                      className="w-10 h-10 rounded-lg object-cover"
                                    />
                                    <div>
                                      <p className="font-medium text-gray-800 truncate max-w-xs">{listing.name}</p>
                                      <p className="text-sm text-gray-500">{listing.address}</p>
                                    </div>
                                  </div>
                                </td>
                                <td className="py-4 px-4">
                                  <span className="font-medium text-gray-800">{views}</span>
                                </td>
                                <td className="py-4 px-4">
                                  <span className="font-medium text-gray-800">{inquiries}</span>
                                </td>
                                <td className="py-4 px-4">
                                  <span className={`font-medium ${
                                    parseFloat(conversion) > 5 ? 'text-green-600' : 
                                    parseFloat(conversion) > 2 ? 'text-yellow-600' : 'text-red-600'
                                  }`}>
                                    {conversion}%
                                  </span>
                                </td>
                                <td className="py-4 px-4">
                                  <span className="font-medium text-gray-800">
                                    ${revenue.toLocaleString()}
                                  </span>
                                </td>
                                <td className="py-4 px-4">
                                  <div className="flex items-center space-x-1">
                                    {[...Array(5)].map((_, i) => (
                                      <Star 
                                        key={i}
                                        className={`w-4 h-4 ${
                                          i < (4 - index % 2) ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                        }`}
                                      />
                                    ))}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="text-center py-12 text-gray-500">
                      <BarChart2 className="w-12 h-12 mx-auto text-gray-300 mb-4" />
                      <p className="font-medium">No analytics data available</p>
                      <p className="text-sm">Add some properties to see detailed analytics</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Show only overview content for non-overview tabs (fallback from original) */}
            {activeTab === 'overview' && (
              <div className="bg-white rounded-xl shadow-md p-6">
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-xl font-semibold text-gray-800">Recent Listings</h2>
                  <button 
                    onClick={() => navigate('/my-listings')}
                    className="text-[#2A9D8F] hover:text-[#264653] transition-colors text-sm font-medium flex items-center"
                  >
                    View All <ChevronRight className="w-4 h-4 ml-1" />
                  </button>
                </div>

                {recentListings.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead>
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Property</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Price</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Views</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Listed Date</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {recentListings.map((listing) => (
                          <tr key={listing._id} className="hover:bg-gray-50 cursor-pointer" onClick={() => navigate(`/listing/${listing._id}`)}>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                <div className="h-10 w-10 flex-shrink-0">
                                  <img className="h-10 w-10 rounded-md object-cover" src={listing.imageUrls[0]} alt={listing.name} />
                                </div>
                                <div className="ml-4">
                                  <div className="text-sm font-medium text-gray-900">{listing.name}</div>
                                  <div className="text-sm text-gray-500">{listing.address}</div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">${listing.regularPrice.toLocaleString()}</div>
                              {listing.offer && (
                                <div className="text-xs text-green-600">
                                  ${listing.discountPrice.toLocaleString()} (discounted)
                                </div>
                              )}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${listing.type === 'rent' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'}`}>
                                {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap">
                              <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                                Active
                              </span>
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                              {listing.views || 0}
                            </td>
                            <td className="px-4 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(listing.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <Building className="w-12 h-12 mx-auto text-gray-400 mb-3" />
                    <p>No listings found</p>
                    <button 
                      onClick={() => navigate('/create-listing')}
                      className="mt-4 px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
                    >
                      Create Your First Listing
                    </button>
                  </div>
                )}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Navigation Item Component
const NavItem = ({ icon: Icon, label, active, onClick, badge, description }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center px-4 py-4 rounded-xl transition-all duration-200 group ${
      active 
        ? 'bg-gradient-to-r from-[#2A9D8F] to-[#264653] text-white shadow-lg transform scale-[1.02]' 
        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-800'
    }`}
  >
    <div className={`p-2 rounded-lg mr-4 ${
      active 
        ? 'bg-white/20' 
        : 'bg-gray-100 group-hover:bg-gray-200'
    }`}>
      <Icon className={`w-5 h-5 ${active ? 'text-white' : 'text-gray-600'}`} />
    </div>
    <div className="flex-1 text-left">
      <div className="flex items-center justify-between">
        <span className="font-medium">{label}</span>
        {badge > 0 && (
          <span className={`text-xs rounded-full h-5 w-5 flex items-center justify-center font-bold ${
            active 
              ? 'bg-white/20 text-white' 
              : 'bg-red-500 text-white'
          }`}>
            {badge}
          </span>
        )}
      </div>
      {description && (
        <p className={`text-xs mt-1 ${
          active ? 'text-white/80' : 'text-gray-500'
        }`}>
          {description}
        </p>
      )}
    </div>
  </button>
);

// Enhanced Stat Card Component
const StatCard = ({ icon: Icon, title, value, trend, color, subtitle, period }) => (
  <motion.div 
    whileHover={{ y: -2, scale: 1.02 }}
    transition={{ duration: 0.2 }}
    className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 relative overflow-hidden"
  >
    <div className="absolute top-0 right-0 w-20 h-20 transform translate-x-10 -translate-y-10">
      <div className={`w-full h-full ${color} opacity-10 rounded-full`}></div>
    </div>
    
    <div className="relative">
      <div className="flex items-center justify-between mb-4">
        <div className={`p-3 rounded-xl ${color.replace('bg-', 'bg-opacity-20 ')} ${color.replace('bg-', 'text-')}`}>
          <Icon className="w-6 h-6" />
        </div>
        {trend && (
          <div className={`flex items-center space-x-1 text-sm font-medium ${
            trend > 0 ? 'text-emerald-600' : 'text-red-600'
          }`}>
            {trend > 0 ? (
              <TrendingUp className="w-4 h-4" />
            ) : (
              <TrendingDown className="w-4 h-4" />
            )}
            <span>{trend > 0 ? '+' : ''}{trend}%</span>
          </div>
        )}
      </div>
      
      <div>
        <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
        <p className="text-sm font-medium text-gray-600 mb-1">{title}</p>
        {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        {period && <p className="text-xs text-gray-400 mt-2">{period}</p>}
      </div>
    </div>
  </motion.div>
);

// Enhanced Activity Item Component
const ActivityItem = ({ icon: Icon, title, time, iconColor, actionButton }) => (
  <div className="flex items-start justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
    <div className="flex items-start space-x-3">
      <div className={`p-2 rounded-lg ${iconColor}`}>
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <p className="text-sm font-medium text-gray-900 mb-1">{title}</p>
        <div className="flex items-center text-xs text-gray-500">
          <Clock className="w-3 h-3 mr-1" />
          <span>{time}</span>
        </div>
      </div>
    </div>
    {actionButton && (
      <div className="flex-shrink-0">
        {actionButton}
      </div>
    )}
  </div>
);

// PropTypes for components
NavItem.propTypes = {
  icon: PropTypes.elementType.isRequired,
  label: PropTypes.string.isRequired,
  active: PropTypes.bool.isRequired,
  onClick: PropTypes.func.isRequired,
  badge: PropTypes.number,
  description: PropTypes.string
};

StatCard.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  trend: PropTypes.number,
  color: PropTypes.string.isRequired,
  subtitle: PropTypes.string,
  period: PropTypes.string
};

ActivityItem.propTypes = {
  icon: PropTypes.elementType.isRequired,
  title: PropTypes.string.isRequired,
  time: PropTypes.string.isRequired,
  iconColor: PropTypes.string.isRequired,
  actionButton: PropTypes.node
};