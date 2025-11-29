import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion } from 'framer-motion';
import { 
  Search, 
  Heart, 
  Calendar, 
  Eye, 
  GraduationCap,
  Clock
} from 'lucide-react';
import { makeRequest } from '../../config/api';

const TenantDashboard = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [stats, setStats] = useState({
    totalFavorites: 0,
    totalBookings: 0,
    pendingViewings: 0,
    completedViewings: 0
  });
  const [bookings, setBookings] = useState([]);
  const [favorites, setFavorites] = useState([]);
  const [searchFilters, setSearchFilters] = useState({
    university: currentUser?.role === 'student' ? currentUser?.university : '',
    priceRange: '',
    bedrooms: '',
    amenities: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [bookingsRes, favoritesRes] = await Promise.all([
        makeRequest('/api/tenant/my-bookings'),
        makeRequest('/api/tenant/favorites')
      ]);

      if (bookingsRes.ok) {
        setBookings(bookingsRes.data.bookings || []);
        setStats(prev => ({
          ...prev,
          totalBookings: bookingsRes.data.bookings?.length || 0,
          pendingViewings: bookingsRes.data.bookings?.filter(b => b.status === 'pending').length || 0,
          completedViewings: bookingsRes.data.bookings?.filter(b => b.status === 'completed').length || 0
        }));
      }

      if (favoritesRes.ok) {
        setFavorites(favoritesRes.data.favorites || []);
        setStats(prev => ({
          ...prev,
          totalFavorites: favoritesRes.data.favorites?.length || 0
        }));
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      const queryParams = new URLSearchParams();
      if (searchFilters.university) queryParams.append('university', searchFilters.university);
      if (searchFilters.priceRange) queryParams.append('priceRange', searchFilters.priceRange);
      if (searchFilters.bedrooms) queryParams.append('bedrooms', searchFilters.bedrooms);
      if (searchFilters.amenities.length > 0) queryParams.append('amenities', searchFilters.amenities.join(','));

      window.location.href = `/search?${queryParams.toString()}`;
    } catch (error) {
      console.error('Search failed:', error);
    }
  };

  const universities = ['UZ', 'MSU', 'NUST', 'HIT', 'CUT'];
  const amenitiesList = ['wifi', 'borehole', 'solar-power', 'security', 'parking', 'gym'];

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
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
                Welcome back, {currentUser?.username}! 👋
              </h1>
              <p className="text-gray-600 mt-2">
                {currentUser?.role === 'student' 
                  ? `Finding accommodation near ${currentUser?.university || 'your university'}`
                  : 'Discover your perfect home'
                }
              </p>
            </div>
            {currentUser?.role === 'student' && (
              <div className="flex items-center bg-blue-100 px-4 py-2 rounded-lg">
                <GraduationCap className="h-6 w-6 text-blue-600 mr-2" />
                <span className="text-blue-800 font-semibold">{currentUser?.university}</span>
              </div>
            )}
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          {[
            { label: 'Saved Properties', value: stats.totalFavorites, icon: Heart, color: 'red' },
            { label: 'Total Bookings', value: stats.totalBookings, icon: Calendar, color: 'blue' },
            { label: 'Pending Viewings', value: stats.pendingViewings, icon: Clock, color: 'yellow' },
            { label: 'Completed Viewings', value: stats.completedViewings, icon: Eye, color: 'green' }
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

        {/* Quick Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-8"
        >
          <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
            <Search className="h-6 w-6 mr-2" />
            Quick Property Search
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
            {currentUser?.role === 'student' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">University</label>
                <select
                  value={searchFilters.university}
                  onChange={(e) => setSearchFilters(prev => ({ ...prev, university: e.target.value }))}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select University</option>
                  {universities.map(uni => (
                    <option key={uni} value={uni}>{uni}</option>
                  ))}
                </select>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Price Range</label>
              <select
                value={searchFilters.priceRange}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, priceRange: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Any Price</option>
                <option value="0-500">$0 - $500</option>
                <option value="500-1000">$500 - $1000</option>
                <option value="1000-2000">$1000 - $2000</option>
                <option value="2000+">$2000+</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Bedrooms</label>
              <select
                value={searchFilters.bedrooms}
                onChange={(e) => setSearchFilters(prev => ({ ...prev, bedrooms: e.target.value }))}
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Any</option>
                <option value="1">1+ Bedroom</option>
                <option value="2">2+ Bedrooms</option>
                <option value="3">3+ Bedrooms</option>
                <option value="4">4+ Bedrooms</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Amenities</label>
              <div className="flex flex-wrap gap-2">
                {amenitiesList.map(amenity => (
                  <label key={amenity} className="flex items-center">
                    <input
                      type="checkbox"
                      checked={searchFilters.amenities.includes(amenity)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSearchFilters(prev => ({ 
                            ...prev, 
                            amenities: [...prev.amenities, amenity] 
                          }));
                        } else {
                          setSearchFilters(prev => ({ 
                            ...prev, 
                            amenities: prev.amenities.filter(a => a !== amenity) 
                          }));
                        }
                      }}
                      className="mr-1"
                    />
                    <span className="text-sm capitalize">{amenity.replace('-', ' ')}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
          
          <button
            onClick={handleSearch}
            className="w-full bg-blue-600 text-white py-3 px-6 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <Search className="h-5 w-5 mr-2" />
            Search Properties
          </button>
        </motion.div>

        {/* Recent Bookings and Favorites */}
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
            
            {bookings.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No bookings yet</p>
                <p className="text-sm text-gray-500">Start exploring properties to book viewings</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bookings.slice(0, 3).map((booking) => (
                  <div key={booking._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{booking.listingId?.name}</h3>
                        <p className="text-sm text-gray-600">{booking.listingId?.address}</p>
                        <p className="text-sm text-gray-500">
                          {new Date(booking.scheduledDate).toLocaleDateString()} at {booking.scheduledTime}
                        </p>
                      </div>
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
                ))}
              </div>
            )}
          </motion.div>

          {/* Saved Properties */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            className="bg-white rounded-xl shadow-lg p-6"
          >
            <h2 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
              <Heart className="h-6 w-6 mr-2" />
              Saved Properties
            </h2>
            
            {favorites.length === 0 ? (
              <div className="text-center py-8">
                <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-600">No saved properties</p>
                <p className="text-sm text-gray-500">Save properties you like to view them later</p>
              </div>
            ) : (
              <div className="space-y-4">
                {favorites.slice(0, 3).map((property) => (
                  <div key={property._id} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-semibold text-gray-800">{property.name}</h3>
                        <p className="text-sm text-gray-600">{property.address}</p>
                        <p className="text-sm font-medium text-blue-600">
                          ${property.regularPrice}/month
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center text-sm text-gray-500">
                          <Eye className="h-4 w-4 mr-1" />
                          {property.totalViews || 0} views
                        </div>
                      </div>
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

export default TenantDashboard;
