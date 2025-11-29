import { useState, useEffect, useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import PropTypes from 'prop-types';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Pencil, 
  Trash2, 
  Building, 
  DollarSign, 
  MapPin, 
  BedDouble, 
  Bath, 
  Search,
  CheckSquare,
  ParkingCircle,
  Plus
} from 'lucide-react';
import { makeRequest } from '../config/api';
import { ListingSkeleton } from '../components/ListingSkeleton';

const ListingCard = ({ listing, onEdit, onDeleteClick }) => {
  const navigate = useNavigate();

  const handleCardClick = (e) => {
    if (e.target.closest('button')) return;
    navigate(`/listing/${listing._id}`);
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      whileHover={{ y: -5 }}
      className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-all duration-300"
      onClick={handleCardClick}
    >
      <div className="relative group">
        <img
          src={listing.imageUrls[0]}
          alt={listing.name}
          className="w-full h-56 object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <div className="absolute top-2 right-2 bg-[#2A9D8F] text-white px-3 py-1.5 rounded-full text-sm font-medium">
          {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
        </div>
        {listing.offer && (
          <div className="absolute top-2 left-2 bg-[#E9C46A] text-gray-900 px-3 py-1.5 rounded-full text-sm font-medium">
            Special Offer
          </div>
        )}
      </div>
      
      <div className="p-5">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{listing.name}</h3>
        
        <div className="flex items-center text-gray-600 mb-3">
          <MapPin className="w-4 h-4 text-[#2A9D8F] mr-2" />
          <span className="text-sm">{listing.address}</span>
        </div>
        
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <div className="flex items-center text-[#2A9D8F] font-semibold">
              <DollarSign className="w-5 h-5" />
              <span className="text-xl">{listing.regularPrice.toLocaleString()}</span>
            </div>
            {listing.offer && (
              <div className="ml-2">
                <span className="line-through text-gray-400 text-sm mr-1">
                  ${listing.regularPrice.toLocaleString()}
                </span>
                <span className="text-[#E76F51] font-semibold">
                  ${listing.discountPrice.toLocaleString()}
                </span>
              </div>
            )}
          </div>
        </div>
        
        <div className="flex gap-4 mb-4">
          <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-full">
            <BedDouble className="w-4 h-4 text-[#2A9D8F] mr-1.5" />
            <span className="text-sm text-gray-600">{listing.bedrooms} beds</span>
          </div>
          <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-full">
            <Bath className="w-4 h-4 text-[#2A9D8F] mr-1.5" />
            <span className="text-sm text-gray-600">{listing.bathrooms} baths</span>
          </div>
        </div>
        
        <div className="flex gap-4 text-gray-600 text-sm mb-4">
          {listing.furnished && (
            <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-full">
              <CheckSquare className="w-4 h-4 text-[#2A9D8F] mr-1.5" />
              <span>Furnished</span>
            </div>
          )}
          {listing.parking && (
            <div className="flex items-center bg-gray-50 px-3 py-1.5 rounded-full">
              <ParkingCircle className="w-4 h-4 text-[#2A9D8F] mr-1.5" />
              <span>Parking</span>
            </div>
          )}
        </div>
        
        <div className="flex justify-end gap-2 pt-3 border-t">
          <button
            onClick={(e) => {
              e.stopPropagation();
              onEdit(listing._id);
            }}
            className="flex items-center px-4 py-2 text-[#2A9D8F] hover:bg-[#2A9D8F]/10 rounded-lg transition-colors"
          >
            <Pencil className="w-4 h-4 mr-2" />
            Edit
          </button>
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDeleteClick(listing._id);
            }}
            className="flex items-center px-4 py-2 text-[#E76F51] hover:bg-[#E76F51]/10 rounded-lg transition-colors"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete
          </button>
        </div>
      </div>
    </motion.div>
  );
};

ListingCard.propTypes = {
  listing: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    address: PropTypes.string.isRequired,
    regularPrice: PropTypes.number.isRequired,
    discountPrice: PropTypes.number,
    bedrooms: PropTypes.number.isRequired,
    bathrooms: PropTypes.number.isRequired,
    furnished: PropTypes.bool.isRequired,
    parking: PropTypes.bool.isRequired,
    type: PropTypes.oneOf(['rent', 'sale']).isRequired,
    offer: PropTypes.bool.isRequired,
    imageUrls: PropTypes.arrayOf(PropTypes.string).isRequired,
    createdAt: PropTypes.string.isRequired,
  }).isRequired,
  onEdit: PropTypes.func.isRequired,
  onDeleteClick: PropTypes.func.isRequired,
};

export const MyListings = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { currentUser } = useSelector(state => state.user);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [showToast, setShowToast] = useState({ show: false, message: '', type: '' });
  const [deleteConfirm, setDeleteConfirm] = useState(null);

  const fetchListings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await makeRequest(`/api/user/listing/${currentUser._id}`);
      
      if (!response.ok) {
        throw new Error(response.message || 'Failed to fetch listings');
      }
      
      setListings(response.data.listings);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [currentUser._id]);

  useEffect(() => {
    if (location.state?.listings) {
      setListings(location.state.listings);
      setLoading(false);
    } else {
      fetchListings();
    }
  }, [location.state, fetchListings]);
  
  const handleDelete = async (listingId) => {
    try {
      const res = await makeRequest(`/api/listing/delete/${listingId}`, {
        method: 'DELETE'
      });
      
      if (!res.ok) throw new Error('Failed to delete listing');

      setListings(prev => prev.filter(listing => listing._id !== listingId));
      setShowToast({ show: true, message: 'Listing deleted successfully', type: 'success' });
      setTimeout(() => setShowToast({ show: false, message: '', type: '' }), 3000);
    } catch (err) {
      setShowToast({ show: true, message: err.message, type: 'error' });
    }
    setDeleteConfirm(null);
  };

  const handleEdit = (listingId) => {
    navigate(`/edit-listing/${listingId}`);
  };

  const filteredListings = listings
    .filter(listing => {
      const matchesSearch = listing.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          listing.address.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesType = filterType === 'all' || listing.type === filterType;
      return matchesSearch && matchesType;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'newest':
          return new Date(b.createdAt) - new Date(a.createdAt);
        case 'oldest':
          return new Date(a.createdAt) - new Date(b.createdAt);
        case 'priceHigh':
          return b.regularPrice - a.regularPrice;
        case 'priceLow':
          return a.regularPrice - b.regularPrice;
        default:
          return 0;
      }
    });

  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, index) => (
          <ListingSkeleton key={index} />
        ))}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-r from-[#264653] to-[#2A9D8F] text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold mb-4">My Listings</h1>
            <p className="text-xl text-gray-200">Manage your property listings</p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex flex-col md:flex-row gap-6 items-center justify-between">
            <div className="flex-1 w-full relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search listings..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-12 pr-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
              />
            </div>
            
            <div className="flex gap-4 w-full md:w-auto">
              <select
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
              >
                <option value="all">All Types</option>
                <option value="rent">For Rent</option>
                <option value="sale">For Sale</option>
              </select>
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="priceHigh">Price High to Low</option>
                <option value="priceLow">Price Low to High</option>
              </select>
            </div>

            <button
              onClick={() => navigate('/create-listing')}
              className="w-full md:w-auto px-6 py-3 bg-[#2A9D8F] hover:bg-[#264653] text-white rounded-xl transition-colors flex items-center justify-center gap-2"
            >
              <Plus className="w-5 h-5" />
              Add Listing
            </button>
          </div>
        </motion.div>

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-8">
            {error}
          </div>
        )}

        <AnimatePresence>
          {filteredListings.length === 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-16"
            >
              <Building className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-gray-600 mb-2">No listings found</h3>
              <p className="text-gray-500">
                {searchTerm || filterType !== 'all'
                  ? "Try adjusting your filters"
                  : "Create your first listing to get started"}
              </p>
            </motion.div>
          ) : (
            <motion.div
              layout
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            >
              {filteredListings.map(listing => (
                <ListingCard 
                  key={listing._id} 
                  listing={listing}
                  onEdit={handleEdit}
                  onDeleteClick={setDeleteConfirm}
                />
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {deleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl p-6 max-w-md w-full">
            <h3 className="text-xl font-semibold mb-4">Delete Listing</h3>
            <p className="text-gray-600 mb-6">
              Are you sure you want to delete this listing? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-4">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-50 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(deleteConfirm)}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {showToast.show && (
        <div className={`fixed bottom-4 right-4 ${
          showToast.type === 'success' ? 'bg-green-500' : 'bg-red-500'
        } text-white px-6 py-3 rounded-lg shadow-lg animate-fade-in-up`}>
          {showToast.message}
        </div>
      )}
    </div>
  );
};