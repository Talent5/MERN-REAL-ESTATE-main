import { useState, useEffect, useCallback } from 'react';
import { useSelector } from 'react-redux';
import { makeRequest } from '../config/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Heart, 
  X, 
  Filter, 
  Grid, 
  List, 
  DollarSign,
  Home,
  Building,
  Trash2,
  Edit3,
  Eye,
  Calendar,
  Tag
} from 'lucide-react';
import { Link } from 'react-router-dom';
import LoadingOverlay from '../components/LoadingOverlay';
import { ListingItem } from '../components/ListingItem';

export const Favorites = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [filterType, setFilterType] = useState('all');
  const [stats, setStats] = useState(null);
  const [selectedFavorites, setSelectedFavorites] = useState([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingFavorite, setEditingFavorite] = useState(null);
  useEffect(() => {
    fetchFavorites();
    fetchStats();
  }, [fetchFavorites]);
  const fetchFavorites = useCallback(async () => {
    try {
      setLoading(true);
      const response = await makeRequest(
        `/api/favorites/user?sortBy=${sortBy}&sortOrder=${sortOrder}&limit=50`
      );
      const data = await response.json();
      
      if (data.success) {
        setFavorites(data.data.favorites);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch favorites');
      console.error('Error fetching favorites:', err);
    } finally {
      setLoading(false);
    }
  }, [sortBy, sortOrder]);

  const fetchStats = async () => {
    try {
      const response = await makeRequest('/api/favorites/stats');
      const data = await response.json();
      
      if (data.success) {
        setStats(data.data);
      }
    } catch (err) {
      console.error('Error fetching stats:', err);
    }
  };

  const removeFavorite = async (listingId) => {
    try {
      const response = await makeRequest(`/api/favorites/remove/${listingId}`, {
        method: 'DELETE'
      });
      const data = await response.json();
      
      if (data.success) {
        setFavorites(favorites.filter(fav => fav.listing._id !== listingId));
        fetchStats(); // Refresh stats
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to remove favorite');
      console.error('Error removing favorite:', err);
    }
  };

  const updateFavorite = async (listingId, updates) => {
    try {
      const response = await makeRequest(`/api/favorites/update/${listingId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      const data = await response.json();
      
      if (data.success) {
        setFavorites(favorites.map(fav => 
          fav.listing._id === listingId ? data.data : fav
        ));
        setShowEditModal(false);
        setEditingFavorite(null);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to update favorite');
      console.error('Error updating favorite:', err);
    }
  };

  const handleBulkRemove = async () => {
    if (selectedFavorites.length === 0) return;
    
    try {
      const promises = selectedFavorites.map(listingId => 
        makeRequest(`/api/favorites/remove/${listingId}`, { method: 'DELETE' })
      );
      
      await Promise.all(promises);
      setFavorites(favorites.filter(fav => !selectedFavorites.includes(fav.listing._id)));
      setSelectedFavorites([]);
      fetchStats();
    } catch (err) {
      setError('Failed to remove selected favorites');
    }
  };

  const filteredFavorites = favorites.filter(favorite => {
    if (filterType === 'all') return true;
    return favorite.listing.type === filterType;
  });

  const toggleFavoriteSelection = (listingId) => {
    setSelectedFavorites(prev => 
      prev.includes(listingId) 
        ? prev.filter(id => id !== listingId)
        : [...prev, listingId]
    );
  };

  const openEditModal = (favorite) => {
    setEditingFavorite(favorite);
    setShowEditModal(true);
  };

  if (!currentUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Sign in to view favorites</h2>
          <p className="text-gray-600 mb-6">You need to be logged in to manage your favorite properties.</p>
          <Link 
            to="/sign-in" 
            className="bg-[#2A9D8F] text-white px-6 py-3 rounded-lg hover:bg-[#264653] transition-colors"
          >
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingOverlay />;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <Heart className="w-8 h-8 text-red-500" />
                My Favorites
              </h1>
              <p className="text-gray-600 mt-2">
                {filteredFavorites.length} saved properties
              </p>
            </div>
            
            {favorites.length > 0 && (
              <div className="flex items-center gap-4">
                {selectedFavorites.length > 0 && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    onClick={handleBulkRemove}
                    className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Remove Selected ({selectedFavorites.length})
                  </motion.button>
                )}
                
                <div className="flex items-center gap-2 bg-white rounded-lg p-1 shadow-md">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-2 rounded-md transition-colors ${
                      viewMode === 'grid' 
                        ? 'bg-[#2A9D8F] text-white' 
                        : 'text-gray-600 hover:text-[#2A9D8F]'
                    }`}
                  >
                    <Grid className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-2 rounded-md transition-colors ${
                      viewMode === 'list' 
                        ? 'bg-[#2A9D8F] text-white' 
                        : 'text-gray-600 hover:text-[#2A9D8F]'
                    }`}
                  >
                    <List className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </motion.div>

        {/* Statistics */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Favorites</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
                </div>
                <Heart className="w-8 h-8 text-red-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">For Rent</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.typeDistribution?.rent || 0}</p>
                </div>
                <Building className="w-8 h-8 text-blue-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">For Sale</p>
                  <p className="text-2xl font-bold text-gray-900">{stats.typeDistribution?.sale || 0}</p>
                </div>
                <Home className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Avg Price</p>
                  <p className="text-2xl font-bold text-gray-900">
                    ${stats.priceStats?.average?.toLocaleString() || 0}
                  </p>
                </div>
                <DollarSign className="w-8 h-8 text-[#2A9D8F]" />
              </div>
            </div>
          </motion.div>
        )}

        {/* Filters and Controls */}
        {favorites.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-xl shadow-lg p-6 mb-8"
          >
            <div className="flex flex-wrap items-center gap-4">
              <div className="flex items-center gap-2">
                <Filter className="w-5 h-5 text-gray-400" />
                <span className="text-sm font-medium text-gray-700">Filter by:</span>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                >
                  <option value="all">All Properties</option>
                  <option value="rent">For Rent</option>
                  <option value="sale">For Sale</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-gray-700">Sort by:</span>
                <select
                  value={`${sortBy}_${sortOrder}`}
                  onChange={(e) => {
                    const [field, order] = e.target.value.split('_');
                    setSortBy(field);
                    setSortOrder(order);
                  }}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                >
                  <option value="createdAt_desc">Date Added (Newest)</option>
                  <option value="createdAt_asc">Date Added (Oldest)</option>
                  <option value="priority_desc">Priority (High to Low)</option>
                  <option value="priority_asc">Priority (Low to High)</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
          >
            <p className="text-red-600">{error}</p>
          </motion.div>
        )}

        {/* Favorites Grid */}
        {filteredFavorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {favorites.length === 0 ? 'No favorites yet' : 'No properties match your filter'}
            </h3>
            <p className="text-gray-600 mb-6">
              {favorites.length === 0 
                ? 'Start browsing properties and add them to your favorites.'
                : 'Try adjusting your filter to see more properties.'
              }
            </p>
            <Link
              to="/search"
              className="inline-flex items-center gap-2 bg-[#2A9D8F] text-white px-6 py-3 rounded-lg hover:bg-[#264653] transition-colors"
            >
              <Eye className="w-5 h-5" />
              Browse Properties
            </Link>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className={`grid gap-6 ${
              viewMode === 'grid' 
                ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                : 'grid-cols-1'
            }`}
          >
            <AnimatePresence>
              {filteredFavorites.map((favorite, index) => (
                <motion.div
                  key={favorite._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="relative group"
                >
                  <div className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow">
                    {/* Selection Checkbox */}
                    <div className="absolute top-4 left-4 z-10">
                      <input
                        type="checkbox"
                        checked={selectedFavorites.includes(favorite.listing._id)}
                        onChange={() => toggleFavoriteSelection(favorite.listing._id)}
                        className="w-5 h-5 text-[#2A9D8F] rounded focus:ring-[#2A9D8F]"
                      />
                    </div>

                    {/* Favorite Actions */}
                    <div className="absolute top-4 right-4 z-10 flex gap-2">
                      <button
                        onClick={() => openEditModal(favorite)}
                        className="p-2 bg-white/90 rounded-full shadow-md hover:bg-white transition-colors"
                        title="Edit favorite"
                      >
                        <Edit3 className="w-4 h-4 text-gray-600" />
                      </button>
                      <button
                        onClick={() => removeFavorite(favorite.listing._id)}
                        className="p-2 bg-white/90 rounded-full shadow-md hover:bg-white transition-colors"
                        title="Remove from favorites"
                      >
                        <X className="w-4 h-4 text-red-500" />
                      </button>
                    </div>

                    <ListingItem 
                      listing={favorite.listing} 
                      showFavoriteButton={false}
                    />

                    {/* Favorite-specific info */}
                    <div className="p-4 border-t border-gray-100">
                      <div className="flex items-center justify-between text-sm text-gray-600">
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4" />
                          Added {new Date(favorite.createdAt).toLocaleDateString()}
                        </div>
                        {favorite.priority && (
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            favorite.priority === 'high' 
                              ? 'bg-red-100 text-red-800'
                              : favorite.priority === 'medium'
                              ? 'bg-yellow-100 text-yellow-800'
                              : 'bg-green-100 text-green-800'
                          }`}>
                            {favorite.priority} priority
                          </span>
                        )}
                      </div>
                      
                      {favorite.notes && (
                        <p className="mt-2 text-sm text-gray-700 italic">
                          "{favorite.notes}"
                        </p>
                      )}
                      
                      {favorite.tags && favorite.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1 mt-2">
                          {favorite.tags.map((tag, tagIndex) => (
                            <span
                              key={tagIndex}
                              className="inline-flex items-center gap-1 px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full"
                            >
                              <Tag className="w-3 h-3" />
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Edit Favorite Modal */}
        <AnimatePresence>
          {showEditModal && editingFavorite && (
            <EditFavoriteModal
              favorite={editingFavorite}
              onClose={() => {
                setShowEditModal(false);
                setEditingFavorite(null);
              }}
              onUpdate={updateFavorite}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Edit Favorite Modal Component
const EditFavoriteModal = ({ favorite, onClose, onUpdate }) => {
  const [formData, setFormData] = useState({
    notes: favorite.notes || '',
    tags: favorite.tags?.join(', ') || '',
    priority: favorite.priority || 'medium'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const tags = formData.tags
      .split(',')
      .map(tag => tag.trim())
      .filter(tag => tag.length > 0);
    
    onUpdate(favorite.listing._id, {
      notes: formData.notes,
      tags,
      priority: formData.priority
    });
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Edit Favorite</h3>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Priority
            </label>
            <select
              value={formData.priority}
              onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Notes
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              placeholder="Add personal notes about this property..."
              rows={3}
              maxLength={300}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent resize-none"
            />
            <p className="text-xs text-gray-500 mt-1">
              {formData.notes.length}/300 characters
            </p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tags
            </label>
            <input
              type="text"
              value={formData.tags}
              onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
              placeholder="dream home, good location, near work..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">
              Separate tags with commas
            </p>
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
            >
              Save Changes
            </button>
          </div>
        </form>
      </motion.div>
    </motion.div>
  );
};
