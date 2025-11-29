import { Link } from 'react-router-dom';
import { FaBed, FaBath, FaParking, FaChair } from 'react-icons/fa';
import { Heart, Share, Eye, Star, MapPin, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';
import PropTypes from 'prop-types';

export const ListingItem = ({ listing, viewMode = 'grid' }) => {
  const isListView = viewMode === 'list';

  if (isListView) {
    return (
      <motion.div
        whileHover={{ scale: 1.01 }}
        transition={{ duration: 0.2 }}
        className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100"
      >
        <Link to={`/listing/${listing._id}`} className="flex flex-col sm:flex-row h-full">
          {/* Image Section */}
          <div className="relative sm:w-80 h-48 sm:h-full min-h-[240px] overflow-hidden">
            <img
              src={
                listing.imageUrls[0] ||
                'https://53.fs1.hubspotusercontent-na1.net/hub/53/hubfs/Sales_Blog/real-estate-business-compressor.jpg?width=595&height=400&name=real-estate-business-compressor.jpg'
              }
              alt="listing cover"
              className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
            />
            
            {/* Overlay Actions */}
            <div className="absolute top-4 left-4 flex gap-2">
              <span className={`px-3 py-1 text-xs font-bold rounded-full text-white backdrop-blur-sm
                ${listing.type === 'rent' ? 'bg-blue-500/90' : 'bg-emerald-500/90'}`}>
                For {listing.type === 'rent' ? 'Rent' : 'Sale'}
              </span>
              {listing.offer && (
                <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-500/90 text-white backdrop-blur-sm">
                  Special Offer
                </span>
              )}
            </div>
            
            <div className="absolute top-4 right-4 flex gap-2">
              <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                <Heart className="w-4 h-4 text-gray-600" />
              </button>
              <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                <Share className="w-4 h-4 text-gray-600" />
              </button>
            </div>

            {/* View Count */}
            <div className="absolute bottom-4 left-4">
              <div className="flex items-center gap-1 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-full text-white text-xs">
                <Eye className="w-3 h-3" />
                <span>24 views</span>
              </div>
            </div>
          </div>

          {/* Content Section */}
          <div className="flex-1 p-6 flex flex-col">
            {/* Title and Rating */}
            <div className="flex justify-between items-start mb-3">
              <h3 className="text-xl font-bold text-gray-900 line-clamp-2 hover:text-[#2A9D8F] transition-colors">
                {listing.name}
              </h3>
              <div className="flex items-center gap-1 ml-4">
                <Star className="w-4 h-4 text-yellow-400 fill-current" />
                <span className="text-sm font-medium text-gray-600">4.8</span>
              </div>
            </div>

            {/* Location */}
            <div className="flex items-center text-gray-600 mb-4">
              <MapPin className="text-[#2A9D8F] w-4 h-4 mr-2 flex-shrink-0" />
              <p className="text-sm">{listing.address}</p>
            </div>

            {/* Description */}
            <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
              {listing.description}
            </p>

            {/* Amenities and Details */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-4">
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FaBed className="text-[#2A9D8F] w-4 h-4" />
                <span>{listing.bedrooms} {listing.bedrooms > 1 ? 'beds' : 'bed'}</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-gray-600">
                <FaBath className="text-[#2A9D8F] w-4 h-4" />
                <span>{listing.bathrooms} {listing.bathrooms > 1 ? 'baths' : 'bath'}</span>
              </div>
              {listing.parking && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FaParking className="text-[#2A9D8F] w-4 h-4" />
                  <span>Parking</span>
                </div>
              )}
              {listing.furnished && (
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <FaChair className="text-[#2A9D8F] w-4 h-4" />
                  <span>Furnished</span>
                </div>
              )}
            </div>

            {/* Price and Action */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-100">
              <div>
                <p className="text-2xl font-bold text-[#264653]">
                  ${listing.offer
                    ? listing.discountPrice?.toLocaleString('en-US')
                    : listing.regularPrice?.toLocaleString('en-US')
                  }
                  {listing.type === 'rent' && (
                    <span className="text-base font-normal text-gray-600">/month</span>
                  )}
                </p>
                {listing.offer && (
                  <p className="text-sm text-gray-500 line-through">
                    ${listing.regularPrice?.toLocaleString('en-US')}
                  </p>
                )}
              </div>
              
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Calendar className="w-3 h-3" />
                <span>Updated 2 days ago</span>
              </div>
            </div>

            {/* Category Badge */}
            {listing.category && listing.category !== 'all' && (
              <div className="mt-3">
                <span className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-[#2A9D8F]/10 to-[#264653]/10 text-[#2A9D8F] rounded-full capitalize border border-[#2A9D8F]/20">
                  {listing.category === 'student' ? '🎓 Student Accommodation' : listing.category}
                </span>
              </div>
            )}
          </div>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      whileHover={{ y: -8, scale: 1.02 }}
      transition={{ duration: 0.3, type: "spring", stiffness: 300 }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden h-full flex flex-col group border border-gray-100"
    >
      <Link to={`/listing/${listing._id}`} className="h-full flex flex-col">
        {/* Image Section */}
        <div className="relative h-52 md:h-64 overflow-hidden">
          <img
            src={
              listing.imageUrls[0] ||
              'https://53.fs1.hubspotusercontent-na1.net/hub/53/hubfs/Sales_Blog/real-estate-business-compressor.jpg?width=595&height=400&name=real-estate-business-compressor.jpg'
            }
            alt="listing cover"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          
          {/* Status Badge */}
          <div className="absolute top-4 left-4">
            <span className={`px-3 py-1 text-xs font-bold rounded-full text-white backdrop-blur-sm
              ${listing.type === 'rent' ? 'bg-blue-500/90' : 'bg-emerald-500/90'}`}>
              For {listing.type === 'rent' ? 'Rent' : 'Sale'}
            </span>
          </div>
          
          {/* Offer Badge */}
          {listing.offer && (
            <div className="absolute top-4 right-4">
              <span className="px-3 py-1 text-xs font-bold rounded-full bg-red-500/90 text-white backdrop-blur-sm">
                🔥 Special Offer
              </span>
            </div>
          )}

          {/* Action Buttons */}
          <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            {!listing.offer && (
              <>
                <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                  <Heart className="w-4 h-4 text-gray-600" />
                </button>
                <button className="p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors">
                  <Share className="w-4 h-4 text-gray-600" />
                </button>
              </>
            )}
          </div>

          {/* View Count and Rating */}
          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-end opacity-0 group-hover:opacity-100 transition-opacity duration-300">
            <div className="flex items-center gap-1 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-full text-white text-xs">
              <Eye className="w-3 h-3" />
              <span>24 views</span>
            </div>
            <div className="flex items-center gap-1 px-2 py-1 bg-black/60 backdrop-blur-sm rounded-full text-white text-xs">
              <Star className="w-3 h-3 text-yellow-400 fill-current" />
              <span>4.8</span>
            </div>
          </div>
        </div>

        {/* Content Section */}
        <div className="p-5 flex-1 flex flex-col">
          {/* Title */}
          <h3 className="text-lg font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-[#2A9D8F] transition-colors">
            {listing.name}
          </h3>

          {/* Location */}
          <div className="flex items-center text-gray-600 mb-3">
            <MapPin className="text-[#2A9D8F] w-4 h-4 mr-2 flex-shrink-0" />
            <p className="text-sm truncate">{listing.address}</p>
          </div>

          {/* Description */}
          <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
            {listing.description}
          </p>

          {/* Price */}
          <div className="mb-4">
            <p className="text-2xl font-bold text-[#264653]">
              ${listing.offer
                ? listing.discountPrice?.toLocaleString('en-US')
                : listing.regularPrice?.toLocaleString('en-US')
              }
              {listing.type === 'rent' && (
                <span className="text-base font-normal text-gray-600">/month</span>
              )}
            </p>
            {listing.offer && (
              <p className="text-sm text-gray-500 line-through">
                ${listing.regularPrice?.toLocaleString('en-US')}
              </p>
            )}
          </div>

          {/* Amenities */}
          <div className="grid grid-cols-2 gap-3 text-xs text-gray-600 mb-4">
            <div className="flex items-center gap-2">
              <FaBed className="text-[#2A9D8F] w-3 h-3" />
              <span>{listing.bedrooms} {listing.bedrooms > 1 ? 'beds' : 'bed'}</span>
            </div>
            <div className="flex items-center gap-2">
              <FaBath className="text-[#2A9D8F] w-3 h-3" />
              <span>{listing.bathrooms} {listing.bathrooms > 1 ? 'baths' : 'bath'}</span>
            </div>
            {listing.parking && (
              <div className="flex items-center gap-2">
                <FaParking className="text-[#2A9D8F] w-3 h-3" />
                <span>Parking</span>
              </div>
            )}
            {listing.furnished && (
              <div className="flex items-center gap-2">
                <FaChair className="text-[#2A9D8F] w-3 h-3" />
                <span>Furnished</span>
              </div>
            )}
          </div>

          {/* Category Badge */}
          {listing.category && listing.category !== 'all' && (
            <div className="mt-auto pt-3 border-t border-gray-100">
              <span className="inline-block px-3 py-1 text-xs font-medium bg-gradient-to-r from-[#2A9D8F]/10 to-[#264653]/10 text-[#2A9D8F] rounded-full capitalize border border-[#2A9D8F]/20">
                {listing.category === 'student' ? '🎓 Student Accommodation' : listing.category}
              </span>
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
};

ListingItem.propTypes = {
  listing: PropTypes.shape({
    _id: PropTypes.string.isRequired,
    name: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    address: PropTypes.string.isRequired,
    regularPrice: PropTypes.number.isRequired,
    discountPrice: PropTypes.number,
    type: PropTypes.oneOf(['rent', 'sale']).isRequired,
    bedrooms: PropTypes.number.isRequired,
    bathrooms: PropTypes.number.isRequired,
    furnished: PropTypes.bool,
    parking: PropTypes.bool,
    offer: PropTypes.bool,
    imageUrls: PropTypes.arrayOf(PropTypes.string).isRequired,
    category: PropTypes.string
  }).isRequired,
  viewMode: PropTypes.oneOf(['grid', 'list'])
};
