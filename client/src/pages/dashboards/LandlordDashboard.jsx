import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Calendar, 
  TrendingUp, 
  Eye, 
  MessageCircle,
  DollarSign,
  Users,
  Home,
  Star,
  BarChart3,
  Clock
} from 'lucide-react';
import { makeRequest } from '../../config/api';

const LandlordDashboard = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [stats, setStats] = useState({
    totalListings: 0,
    totalBookings: 0,
    pendingBookings: 0,
    totalViews: 0
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [topListings, setTopListings] = useState([]);
  const [monthlyStats, setMonthlyStats] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const response = await makeRequest('/api/landlord/dashboard');
      
      if (response.ok) {
        setStats(response.data.stats);
        setRecentBookings(response.data.recentBookings || []);
        setTopListings(response.data.topListings || []);
        setMonthlyStats(response.data.monthlyStats || []);
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePromoteListing = async (listingId) => {
    try {
      const response = await makeRequest(`/api/landlord/listings/${listingId}/promote`, {
        method: 'POST',
        body: JSON.stringify({
          promotionType: 'top-listing',
          duration: 7
        })
      });

      if (response.ok) {
        alert('Listing promoted successfully!');
        fetchDashboardData(); // Refresh data
      }
    } catch (error) {
      console.error('Failed to promote listing:', error);
      alert('Failed to promote listing');
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const response = await makeRequest(`/api/landlord/bookings/${bookingId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });

      if (response.ok) {
        fetchDashboardData(); // Refresh data
      }
    } catch (error) {
      console.error('Failed to update booking status:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 p-6">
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
                Landlord Dashboard 🏠
              </h1>
              <p className="text-gray-600 mt-2">
                Welcome back, {currentUser?.businessName || currentUser?.username}!
              </p>
              <div className="flex items-center mt-2">
                <Star className="h-5 w-5 text-yellow-500 mr-1" />
                <span className="text-gray-700">
                  {currentUser?.rating?.average?.toFixed(1) || '0.0'} 
                  ({currentUser?.rating?.count || 0} reviews)
                </span>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-600">Subscription</div>
              <div className={`px-3 py-1 rounded-full text-sm font-medium ${
                currentUser?.subscriptionTier === 'premium' 
                  ? 'bg-purple-100 text-purple-800'
                  : currentUser?.subscriptionTier === 'basic'
                  ? 'bg-blue-100 text-blue-800'
                  : 'bg-gray-100 text-gray-800'
              }`}>
                {currentUser?.subscriptionTier?.toUpperCase() || 'FREE'}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Active Listings', value: stats.totalListings, icon: Home, color: 'blue' },
            { label: 'Total Bookings', value: stats.totalBookings, icon: Calendar, color: 'green' },
            { label: 'Pending Viewings', value: stats.pendingBookings, icon: Clock, color: 'yellow' },
            { label: 'Total Views', value: stats.totalViews, icon: Eye, color: 'purple' }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-lg p-6"
            >
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-gray-600 text-sm">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-800">{stat.value}</p>
                </div>
                <stat.icon className={`h-8 w-8 text-${stat.color}-500`} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Quick Actions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-8"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <button
              onClick={() => window.location.href = '/create-listing'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-green-500 hover:bg-green-50 transition-colors"
            >
              <Home className="h-6 w-6 text-gray-500 mr-2" />
              Add New Listing
            </button>
            <button
              onClick={() => window.location.href = '/landlord/calendar'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-blue-500 hover:bg-blue-50 transition-colors"
            >
              <Calendar className="h-6 w-6 text-gray-500 mr-2" />
              View Calendar
            </button>
            <button
              onClick={() => window.location.href = '/landlord/payments'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-purple-500 hover:bg-purple-50 transition-colors"
            >
              <DollarSign className="h-6 w-6 text-gray-500 mr-2" />
              Payment Tracking
            </button>
            <button
              onClick={() => window.location.href = '/landlord/messages'}
              className="flex items-center justify-center p-4 border-2 border-dashed border-gray-300 rounded-lg hover:border-orange-500 hover:bg-orange-50 transition-colors"
            >
              <MessageCircle className="h-6 w-6 text-gray-500 mr-2" />
              Messages
            </button>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Bookings */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <Calendar className="h-6 w-6 mr-2" />
              Recent Bookings
            </h2>
            
            {recentBookings.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No recent bookings</p>
              </div>
            ) : (
              <div className="space-y-4">
                {recentBookings.slice(0, 5).map((booking) => (
                  <div key={booking._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{booking.tenantId?.username}</h3>
                        <p className="text-sm text-gray-600">{booking.listingId?.name}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(booking.scheduledDate).toLocaleDateString()} at {booking.scheduledTime}
                        </p>
                      </div>
                      <div className="flex space-x-2">
                        {booking.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleBookingStatus(booking._id, 'confirmed')}
                              className="px-3 py-1 bg-green-500 text-white rounded text-xs hover:bg-green-600"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleBookingStatus(booking._id, 'cancelled')}
                              className="px-3 py-1 bg-red-500 text-white rounded text-xs hover:bg-red-600"
                            >
                              Decline
                            </button>
                          </>
                        )}
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                          booking.status === 'confirmed' 
                            ? 'bg-green-100 text-green-800'
                            : booking.status === 'pending'
                            ? 'bg-yellow-100 text-yellow-800'
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {booking.status}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Top Performing Listings */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <TrendingUp className="h-6 w-6 mr-2" />
              Top Performing Listings
            </h2>
            
            {topListings.length === 0 ? (
              <div className="text-center py-8">
                <Home className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No listings yet</p>
              </div>
            ) : (
              <div className="space-y-4">
                {topListings.map((listing) => (
                  <div key={listing._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{listing.name}</h3>
                        <p className="text-sm font-medium text-green-600">
                          ${listing.regularPrice}/month
                        </p>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 mt-1">
                          <span className="flex items-center">
                            <Eye className="h-4 w-4 mr-1" />
                            {listing.totalViews} views
                          </span>
                          <span className="flex items-center">
                            <Users className="h-4 w-4 mr-1" />
                            {listing.totalFavorites} saves
                          </span>
                        </div>
                      </div>
                      <button
                        onClick={() => handlePromoteListing(listing._id)}
                        className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
                      >
                        Promote
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        {/* Monthly Performance Chart */}
        {monthlyStats.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white rounded-xl shadow-lg p-6 mt-8"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <BarChart3 className="h-6 w-6 mr-2" />
              Monthly Performance
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {monthlyStats.slice(-3).map((stat, index) => (
                <div key={index} className="text-center p-4 border border-gray-200 rounded-lg">
                  <div className="text-2xl font-bold text-gray-800">{stat.bookings}</div>
                  <div className="text-sm text-gray-600">
                    {new Date(stat._id.year, stat._id.month - 1).toLocaleDateString('en-US', { 
                      month: 'long', 
                      year: 'numeric' 
                    })}
                  </div>
                  <div className="text-xs text-gray-500">{stat.viewings} viewings</div>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default LandlordDashboard;
