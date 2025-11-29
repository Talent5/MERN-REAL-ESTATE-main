import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Users, 
  Home, 
  Calendar,
  TrendingUp,
  MapPin,
  GraduationCap,
  Shield,
  DollarSign,
  MessageCircle,
  BarChart3,
  Flag
} from 'lucide-react';
import { makeRequest } from '../../config/api';

const AdminDashboard = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [stats, setStats] = useState({
    users: { total: 0, landlords: 0, tenants: 0, students: 0 },
    listings: { total: 0, active: 0, flagged: 0, student: 0 },
    bookings: { total: 0, pending: 0, completed: 0 },
    subscriptions: { paid: 0 }
  });
  const [recentActivities, setRecentActivities] = useState({
    users: [],
    listings: []
  });
  const [analytics, setAnalytics] = useState({
    locationHeatmap: [],
    universityDistribution: []
  });
  const [flaggedListings, setFlaggedListings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
    fetchFlaggedListings();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await makeRequest('/api/admin/dashboard');
      
      if (response.ok) {
        setStats(response.data.stats);
        setRecentActivities(response.data.recentActivities);
        setAnalytics(response.data.analytics);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchFlaggedListings = async () => {
    try {
      const response = await makeRequest('/api/admin/listings/flagged?limit=5');
      if (response.ok) {
        setFlaggedListings(response.data.listings || []);
      }
    } catch (error) {
      console.error('Failed to fetch flagged listings:', error);
    }
  };

  const handleFlagListing = async (listingId, flagged, reason = '') => {
    try {
      const response = await makeRequest(`/api/admin/listings/${listingId}/flag`, {
        method: 'PATCH',
        body: JSON.stringify({
          flagged,
          flagReason: reason,
          adminNotes: flagged ? `Flagged by admin: ${currentUser?.username}` : ''
        })
      });

      if (response.ok) {
        fetchFlaggedListings();
        fetchDashboardData();      }
    } catch (error) {
      console.error('Failed to flag listing:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                Admin Dashboard 🔧
              </h1>
              <p className="text-gray-600 mt-2">
                Welcome back, {currentUser?.username}! System overview and management
              </p>
            </div>
            <div className="flex items-center bg-purple-100 px-4 py-2 rounded-lg">
              <Shield className="h-6 w-6 text-purple-600 mr-2" />
              <span className="text-purple-800 font-semibold">ADMIN</span>
            </div>
          </div>
        </motion.div>

        {/* System Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { 
              label: 'Total Users', 
              value: stats.users.total, 
              subtext: `${stats.users.landlords} landlords, ${stats.users.tenants} tenants`,
              icon: Users, 
              color: 'blue' 
            },
            { 
              label: 'Active Listings', 
              value: stats.listings.active, 
              subtext: `${stats.listings.flagged} flagged, ${stats.listings.student} student`,
              icon: Home, 
              color: 'green' 
            },
            { 
              label: 'Total Bookings', 
              value: stats.bookings.total, 
              subtext: `${stats.bookings.pending} pending`,
              icon: Calendar, 
              color: 'orange' 
            },
            { 
              label: 'Paid Subscriptions', 
              value: stats.subscriptions.paid, 
              subtext: 'Active premium users',
              icon: DollarSign, 
              color: 'purple' 
            }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={`h-8 w-8 text-${stat.color}-500`} />
                <span className="text-2xl font-bold text-gray-800">{stat.value}</span>
              </div>
              <div>
                <p className="text-gray-800 font-medium">{stat.label}</p>
                <p className="text-sm text-gray-500">{stat.subtext}</p>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Quick Admin Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-8"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button
              onClick={() => window.location.href = '/admin/users'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <Users className="h-6 w-6 text-gray-500 mr-2" />
              Manage Users
            </button>
            <button
              onClick={() => window.location.href = '/admin/listings'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
            >
              <Home className="h-6 w-6 text-gray-500 mr-2" />
              Review Listings
            </button>
            <button
              onClick={() => window.location.href = '/admin/analytics'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <BarChart3 className="h-6 w-6 text-gray-500 mr-2" />
              View Analytics
            </button>
            <button
              onClick={() => window.location.href = '/admin/support'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
            >
              <MessageCircle className="h-6 w-6 text-gray-500 mr-2" />
              Support Chat
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Flagged Listings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <Flag className="h-6 w-6 mr-2 text-red-500" />
              Flagged Listings ({stats.listings.flagged})
            </h2>
            
            {flaggedListings.length === 0 ? (
              <div className="text-center py-8">
                <Flag className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No flagged listings</p>
              </div>
            ) : (
              <div className="space-y-4">
                {flaggedListings.map((listing) => (
                  <div key={listing._id} className="border border-red-200 rounded-lg p-4 bg-red-50">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{listing.name}</h3>
                        <p className="text-sm text-gray-600">{listing.userRef?.businessName || listing.userRef?.username}</p>
                        <p className="text-sm text-red-600">Reason: {listing.flagReason}</p>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleFlagListing(listing._id, false)}
                          className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => window.location.href = `/listing/${listing._id}`}
                          className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                        >
                          Review
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <TrendingUp className="h-6 w-6 mr-2" />
              Recent Activity
            </h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="font-medium text-gray-700 mb-2">New Users</h3>
                {recentActivities.users.length === 0 ? (
                  <p className="text-sm text-gray-500">No recent users</p>
                ) : (
                  recentActivities.users.map((user) => (
                    <div key={user._id} className="flex items-center justify-between py-2 border-b border-gray-100">
                      <div>
                        <span className="font-medium">{user.username}</span>
                        <span className={`ml-2 px-2 py-1 rounded text-xs ${
                          user.role === 'landlord' ? 'bg-green-100 text-green-800' :
                          user.role === 'student' ? 'bg-blue-100 text-blue-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {user.role}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div>
                <h3 className="font-medium text-gray-700 mb-2">New Listings</h3>
                {recentActivities.listings.length === 0 ? (
                  <p className="text-sm text-gray-500">No recent listings</p>
                ) : (
                  recentActivities.listings.map((listing) => (
                    <div key={listing._id} className="flex items-center justify-between py-2 border-b border-gray-100">
                      <div>
                        <span className="font-medium">{listing.name}</span>
                        <span className="ml-2 text-sm text-gray-600">
                          ${listing.regularPrice}/month
                        </span>
                      </div>
                      <span className="text-sm text-gray-500">
                        {new Date(listing.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Analytics Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Location Heatmap */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <MapPin className="h-6 w-6 mr-2" />
              Popular Locations
            </h2>
            
            {analytics.locationHeatmap.length === 0 ? (
              <div className="text-center py-8">
                <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No location data available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {analytics.locationHeatmap.slice(0, 5).map((location, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-800">{location._id || 'Unknown'}</div>
                      <div className="text-sm text-gray-600">{location.count} listings</div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-green-600">
                        ${location.avgPrice?.toFixed(0) || 0}/month
                      </div>
                      <div className="text-sm text-gray-500">avg price</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* University Distribution */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <GraduationCap className="h-6 w-6 mr-2" />
              Student Accommodation by University
            </h2>
            
            {analytics.universityDistribution.length === 0 ? (
              <div className="text-center py-8">
                <GraduationCap className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No university data available</p>
              </div>
            ) : (
              <div className="space-y-3">
                {analytics.universityDistribution.map((uni, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
                    <div>
                      <div className="font-medium text-gray-800">{uni._id}</div>
                      <div className="text-sm text-gray-600">
                        {uni.count} properties • {uni.avgDistance?.toFixed(1) || 0}km avg distance
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium text-blue-600">
                        ${uni.avgPrice?.toFixed(0) || 0}/month
                      </div>
                      <div className="text-sm text-gray-500">avg price</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
