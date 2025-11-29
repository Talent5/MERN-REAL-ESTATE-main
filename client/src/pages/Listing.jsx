/* eslint-disable no-unused-vars */
import { useEffect, useState, useRef } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { makeRequest } from "../config/api";
import { useSelector } from "react-redux";
import { Helmet } from "react-helmet-async";
import {
  Building,
  DollarSign,
  MapPin,
  BedDouble,
  Bath,
  CheckSquare,
  ParkingCircle,
  Share2,
  ChevronLeft,
  Sofa,
  Mail,
  School,
  Calendar,
  Check,
  Heart,
  Phone,
  Clock,
  Info,
  X,
  Map,
  ChevronRight,
  ArrowLeft,
  User,
  Loader2
} from 'lucide-react';
import { Swiper, SwiperSlide } from 'swiper/react';
import { Navigation, Pagination, Autoplay } from 'swiper/modules';
import { motion, AnimatePresence } from 'framer-motion';
import 'swiper/css';
import 'swiper/css/navigation';
import 'swiper/css/pagination';
import { FaGraduationCap } from 'react-icons/fa';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

export const Listing = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);
  const [contactLandlord, setContactLandlord] = useState(false);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [messageSent, setMessageSent] = useState(false);
  const [messageError, setMessageError] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [favorited, setFavorited] = useState(false);
  const [activeTab, setActiveTab] = useState('details');
  const [relatedListings, setRelatedListings] = useState([]);
  const modalRef = useRef(null);
  const params = useParams();
  const navigate = useNavigate();

  // Listen for clicks outside the modal to close it
  useEffect(() => {
    function handleClickOutside(event) {
      if (modalRef.current && !modalRef.current.contains(event.target)) {
        setIsModalOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [modalRef]);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        setLoading(true);
        const res = await makeRequest(`/api/listing/get/${params.listingId}`);

        if (!res.ok) {
          throw new Error(res.message || 'Failed to fetch listing');
        }

        setListing(res.data);

        // Once we have the listing, fetch related listings
        if (res.data) {
          fetchRelatedListings(res.data.type, res.data.propertyCategory);
        }

        setLoading(false);
      } catch (error) {
        console.error(error);
        setError(true);
        setLoading(false);
      }
    };

    const fetchRelatedListings = async (type, category) => {
      try {
        // Construct query parameters based on the current listing
        const queryParams = new URLSearchParams({
          type,
          category: category || 'residential',
          limit: 3
        }).toString();

        const res = await makeRequest(`/api/listing/search?${queryParams}`);

        if (!res.ok) {
          throw new Error(res.message || 'Failed to fetch related listings');
        }

        // Filter out the current listing
        const filteredListings = res.data.filter(item => item._id !== params.listingId);
        setRelatedListings(filteredListings.slice(0, 3));
      } catch (error) {
        console.error('Error fetching related listings:', error);
      }
    };

    fetchListing();
  }, [params.listingId]);

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.href);
    // Show a nicer notification instead of an alert
    const notification = document.createElement('div');
    notification.className = 'fixed bottom-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
    notification.innerText = 'Link copied to clipboard!';
    document.body.appendChild(notification);

    setTimeout(() => {
      notification.remove();
    }, 3000);
  };

  const toggleFavorite = async () => {
    if (!currentUser) {
      navigate('/signin');
      return;
    }

    setFavorited(!favorited);

    // Here you would add the logic to save favorite to user profile
    // try {
    //   const res = await makeRequest('/api/user/favorites', {
    //     method: 'POST',
    //     body: JSON.stringify({
    //       listingId: listing._id,
    //       action: favorited ? 'remove' : 'add'
    //     })
    //   });
    //   // Handle response
    // } catch (error) {
    //   console.error('Error updating favorites:', error);
    //   setFavorited(!favorited); // Revert on error
    // }
  };

  const handleModalImage = (index) => {
    setSelectedImage(index);
    setIsModalOpen(true);
  };

  const handleSubmitMessage = async (e) => {
    e.preventDefault();

    if (!currentUser) {
      navigate('/signin');
      return;
    }

    if (!message.trim()) {
      setMessageError('Please enter a message');
      return;
    }

    try {
      setSending(true);
      setMessageError('');

      // Simulate API call for now
      await new Promise(resolve => setTimeout(resolve, 1000));

      // Here you would add the actual API call
      // const res = await makeRequest('/api/messages', {
      //   method: 'POST',
      //   body: JSON.stringify({
      //     listingId: listing._id,
      //     to: listing.userRef,
      //     message
      //   })
      // });

      setMessage('');
      setMessageSent(true);
      setSending(false);
    } catch (error) {
      console.error('Error sending message:', error);
      setMessageError('Failed to send message. Please try again.');
      setSending(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-[#2A9D8F] border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-4xl mx-auto bg-red-50 text-red-600 p-6 rounded-lg shadow-md flex flex-col items-center">
          <div className="text-center mb-6">
            <Info size={48} className="mx-auto mb-4 text-red-500" />
            <h2 className="text-2xl font-bold mb-2">Error Loading Listing</h2>
            <p>We couldn't find the property you're looking for.</p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center px-6 py-3 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
          >
            <ArrowLeft className="mr-2 h-5 w-5" />
            Back to Search
          </Link>
        </div>
      </div>
    );
  }

  if (!listing) return null;

  // Format coordinates for the map
  const position = [
    parseFloat(listing.latitude || 0),
    parseFloat(listing.longitude || 0)
  ];

  // Prepare schema.org JSON-LD data
  const ListingSchema = {
    "@context": "https://schema.org",
    "@type": "RealEstateListing",
    "name": listing.name,
    "description": listing.description,
    "price": listing.regularPrice,
    "priceCurrency": "USD",
    "address": {
      "@type": "PostalAddress",
      "streetAddress": listing.address
    },
    "numberOfRooms": listing.bedrooms,
    "numberOfBathroomsTotal": listing.bathrooms,
    "image": listing.imageUrls
  };

  return (
    <>
      <Helmet>
        <title>{listing.name} | Epic Real Estate</title>
        <meta name="description" content={listing.description?.substring(0, 160)} />
        <meta property="og:title" content={`${listing.name} | Epic Real Estate`} />
        <meta property="og:description" content={listing.description?.substring(0, 160)} />
        <meta property="og:image" content={listing.imageUrls[0]} />
        <meta property="og:url" content={window.location.href} />
        <meta property="og:type" content="website" />
      </Helmet>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="min-h-screen bg-gray-50 pb-16"
      >
        {/* Back Button & Breadcrumbs */}
        <div className="bg-white shadow-sm">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="flex items-center text-sm text-gray-500">
              <Link to="/" className="hover:text-[#2A9D8F]">Home</Link>
              <ChevronRight className="w-4 h-4 mx-2" />
              <Link to="/search" className="hover:text-[#2A9D8F]">Search</Link>
              <ChevronRight className="w-4 h-4 mx-2" />
              <span className="text-gray-900 font-medium truncate">{listing.name}</span>
            </div>
          </div>
        </div>

        {/* Hero Section with Image Slider */}
        <div className="relative bg-gray-900">
          <Swiper
            modules={[Navigation, Pagination, Autoplay]}
            navigation
            pagination={{ clickable: true }}
            autoplay={{ delay: 3000, disableOnInteraction: false }}
            className="h-[60vh] md:h-[70vh]"
          >
            {listing.imageUrls.map((url, index) => (
              <SwiperSlide key={index}>
                <div
                  className="relative w-full h-full cursor-pointer"
                  onClick={() => handleModalImage(index)}
                >
                  <img
                    src={url}
                    alt={`Property ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/50" />
                </div>
              </SwiperSlide>
            ))}
          </Swiper>

          {/* Property Tags */}
          <div className="absolute top-4 left-4 z-10 flex gap-2">
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${listing.type === 'rent'
              ? 'bg-[#2A9D8F] text-white'
              : 'bg-[#E76F51] text-white'
              }`}>
              {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            {listing.offer && (
              <span className="bg-[#E9C46A] text-gray-900 px-4 py-2 rounded-full text-sm font-semibold">
                Special Offer
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="absolute top-4 right-4 z-10 flex gap-2">
            <button
              onClick={handleShare}
              className="p-2 bg-white/90 hover:bg-white rounded-full shadow-md transition-colors"
              aria-label="Share listing"
              title="Share listing"
            >
              <Share2 className="w-5 h-5 text-gray-700" />
            </button>
            <button
              onClick={toggleFavorite}
              className={`p-2 ${favorited ? 'bg-red-500 text-white' : 'bg-white/90 hover:bg-white text-gray-700'} rounded-full shadow-md transition-colors`}
              aria-label={favorited ? "Remove from favorites" : "Add to favorites"}
              title={favorited ? "Remove from favorites" : "Add to favorites"}
            >
              <Heart className={`w-5 h-5 ${favorited ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>

        {/* Main Content */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-20 relative z-10">
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-2xl shadow-xl overflow-hidden"
          >
            {/* Property Header */}
            <div className="p-8 border-b">
              <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
                <div className="mb-4 lg:mb-0">
                  <h1 className="text-3xl font-bold text-gray-900 mb-2">{listing.name}</h1>
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-2 text-[#2A9D8F]" />
                    <span>{listing.address}</span>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <div className="text-3xl font-bold text-[#2A9D8F]">
                    ${listing.regularPrice.toLocaleString()}
                    {listing.type === 'rent' && (
                      <span className="text-lg text-gray-600 ml-1">/month</span>
                    )}
                  </div>
                  {listing.offer && (
                    <div className="mt-1">
                      <span className="line-through text-gray-400 mr-2">
                        ${(listing.regularPrice + listing.discountPrice).toLocaleString()}
                      </span>
                      <span className="text-[#E76F51] font-semibold">
                        Save ${listing.discountPrice.toLocaleString()}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Tab Navigation */}
            <div className="border-b">
              <div className="flex space-x-8 p-4 overflow-x-auto">
                <button
                  onClick={() => setActiveTab('details')}
                  className={`pb-4 px-1 font-medium text-sm transition-colors border-b-2 ${activeTab === 'details'
                    ? 'border-[#2A9D8F] text-[#2A9D8F]'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                >
                  Details
                </button>
                <button
                  onClick={() => setActiveTab('location')}
                  className={`pb-4 px-1 font-medium text-sm transition-colors border-b-2 ${activeTab === 'location'
                    ? 'border-[#2A9D8F] text-[#2A9D8F]'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                >
                  Location
                </button>
                {listing.propertyCategory === 'student' && (
                  <button
                    onClick={() => setActiveTab('student')}
                    className={`pb-4 px-1 font-medium text-sm transition-colors border-b-2 ${activeTab === 'student'
                      ? 'border-[#2A9D8F] text-[#2A9D8F]'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    Student Info
                  </button>
                )}
                <button
                  onClick={() => setActiveTab('contact')}
                  className={`pb-4 px-1 font-medium text-sm transition-colors border-b-2 ${activeTab === 'contact'
                    ? 'border-[#2A9D8F] text-[#2A9D8F]'
                    : 'border-transparent text-gray-600 hover:text-gray-900'
                    }`}
                >
                  Contact Landlord
                </button>
                {listing.virtualTourUrl && (
                  <button
                    onClick={() => setActiveTab('tour')}
                    className={`pb-4 px-1 font-medium text-sm transition-colors border-b-2 ${activeTab === 'tour'
                      ? 'border-[#2A9D8F] text-[#2A9D8F]'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                  >
                    360° Tour
                  </button>
                )}
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-8">
              {/* Details Tab */}
              {activeTab === 'details' && (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                  {/* Left Column - Features */}
                  <div className="space-y-6 md:col-span-1">
                    <h2 className="text-xl font-semibold text-gray-900">Property Features</h2>
                    <div className="grid grid-cols-1 gap-4">
                      <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                        <BedDouble className="w-6 h-6 text-[#2A9D8F] mr-3 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-gray-500">Bedrooms</p>
                          <p className="font-semibold">{listing.bedrooms}</p>
                        </div>
                      </div>
                      <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                        <Bath className="w-6 h-6 text-[#2A9D8F] mr-3 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-gray-500">Bathrooms</p>
                          <p className="font-semibold">{listing.bathrooms}</p>
                        </div>
                      </div>
                      <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                        <Building className="w-6 h-6 text-[#2A9D8F] mr-3 flex-shrink-0" />
                        <div>
                          <p className="text-sm text-gray-500">Property Type</p>
                          <p className="font-semibold capitalize">{listing.propertyCategory || 'Residential'}</p>
                        </div>
                      </div>
                      {listing.parking && (
                        <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                          <ParkingCircle className="w-6 h-6 text-[#2A9D8F] mr-3 flex-shrink-0" />
                          <div>
                            <p className="text-sm text-gray-500">Parking</p>
                            <p className="font-semibold">Available</p>
                          </div>
                        </div>
                      )}
                      {listing.furnished && (
                        <div className="flex items-center p-4 bg-gray-50 rounded-xl">
                          <Sofa className="w-6 h-6 text-[#2A9D8F] mr-3 flex-shrink-0" />
                          <div>
                            <p className="text-sm text-gray-500">Furnished</p>
                            <p className="font-semibold">Yes</p>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Key Highlights */}
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Highlights</h3>
                      <ul className="space-y-2">
                        {[
                          'Pet friendly environment',
                          'Close to shopping centers',
                          'Modern interior design',
                          'Secure neighborhood'
                        ].map((highlight, index) => (
                          <li key={index} className="flex items-start">
                            <Check className="w-5 h-5 text-[#2A9D8F] mr-2 mt-0.5 flex-shrink-0" />
                            <span>{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Right Column - Description */}
                  <div className="space-y-6 md:col-span-2">
                    <h2 className="text-xl font-semibold text-gray-900">Description</h2>
                    <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                      {listing.description}
                    </p>

                    {/* Property Images Gallery */}
                    <div className="mt-8">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Photo Gallery</h3>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {listing.imageUrls.slice(0, 6).map((url, index) => (
                          <div
                            key={index}
                            className="relative aspect-square rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                            onClick={() => handleModalImage(index)}
                          >
                            <img
                              src={url}
                              alt={`Property ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        ))}
                        {listing.imageUrls.length > 6 && (
                          <div
                            className="relative aspect-square rounded-lg overflow-hidden cursor-pointer group"
                            onClick={() => handleModalImage(6)}
                          >
                            <img
                              src={listing.imageUrls[6]}
                              alt={`Property 7`}
                              className="w-full h-full object-cover group-hover:opacity-30 transition-opacity"
                            />
                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                              <span className="text-white font-semibold text-lg">
                                +{listing.imageUrls.length - 6} more
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Location Tab */}
              {activeTab === 'location' && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900">Location</h2>
                  <div className="rounded-xl overflow-hidden shadow-md h-[400px]">
                    {position[0] !== 0 && position[1] !== 0 ? (
                      <MapContainer
                        center={position}
                        zoom={15}
                        style={{ height: '100%', width: '100%' }}
                      >
                        <TileLayer
                          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />
                        <Marker position={position}>
                          <Popup>
                            <div className="p-2">
                              <h3 className="font-semibold">{listing.name}</h3>
                              <p className="text-sm">{listing.address}</p>
                            </div>
                          </Popup>
                        </Marker>
                      </MapContainer>
                    ) : (
                      <div className="h-full w-full flex items-center justify-center bg-gray-100">
                        <div className="text-center p-4">
                          <Map className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                          <p>Location information not available</p>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="mt-6 bg-gray-50 p-6 rounded-xl">
                    <h3 className="text-lg font-semibold mb-4">Neighborhood</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-medium text-[#2A9D8F] mb-2">Nearby Amenities</h4>
                        <ul className="space-y-1 text-gray-600">
                          <li className="flex items-center">
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            Supermarket (0.5 miles)
                          </li>
                          <li className="flex items-center">
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            Public Transportation (0.3 miles)
                          </li>
                          <li className="flex items-center">
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            Parks & Recreation (0.7 miles)
                          </li>
                        </ul>
                      </div>
                      <div>
                        <h4 className="font-medium text-[#2A9D8F] mb-2">Transportation</h4>
                        <ul className="space-y-1 text-gray-600">
                          <li className="flex items-center">
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            Bus Stops (0.2 miles)
                          </li>
                          <li className="flex items-center">
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            Train Station (1.5 miles)
                          </li>
                          <li className="flex items-center">
                            <Check className="w-4 h-4 mr-2 text-green-500" />
                            Highway Access (1.0 miles)
                          </li>
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Student Info Tab */}
              {activeTab === 'student' && listing.propertyCategory === 'student' && (
                <div className="space-y-6">
                  <div className="bg-blue-50 rounded-xl p-6">
                    <div className="flex items-center mb-4">
                      <FaGraduationCap className="w-6 h-6 text-[#2A9D8F] mr-3" />
                      <h2 className="text-xl font-semibold text-gray-900">Student Accommodation</h2>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-y-8 gap-x-12">
                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Property Details</h3>
                        <ul className="space-y-4">
                          <li className="flex items-start">
                            <School className="w-5 h-5 text-[#2A9D8F] mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-sm text-gray-500">Nearest Institution</p>
                              <p className="font-semibold">{listing.nearestInstitution || 'Not specified'}</p>
                            </div>
                          </li>
                          <li className="flex items-start">
                            <Calendar className="w-5 h-5 text-[#2A9D8F] mr-3 mt-0.5 flex-shrink-0" />
                            <div>
                              <p className="text-sm text-gray-500">Available From</p>
                              <p className="font-semibold">
                                {listing.availableFrom
                                  ? new Date(listing.availableFrom).toLocaleDateString()
                                  : 'Immediately'}
                              </p>
                            </div>
                          </li>
                          {listing.billsIncluded && (
                            <li className="flex items-start">
                              <Check className="w-5 h-5 text-green-500 mr-3 mt-0.5 flex-shrink-0" />
                              <div>
                                <p className="text-sm text-gray-500">Bills</p>
                                <p className="font-semibold text-green-700">All bills included</p>
                              </div>
                            </li>
                          )}
                        </ul>
                      </div>

                      <div>
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Student Amenities</h3>
                        <ul className="space-y-2">
                          {[
                            'High-speed Wi-Fi internet',
                            'Study desk & chair',
                            'Laundry facilities',
                            'Communal spaces',
                            'Security system'
                          ].map((amenity, index) => (
                            <li key={index} className="flex items-center">
                              <Check className="w-5 h-5 text-[#2A9D8F] mr-2 flex-shrink-0" />
                              <span>{amenity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    <div className="mt-8 p-4 bg-blue-100 rounded-lg">
                      <h3 className="font-medium flex items-center mb-2">
                        <Info className="w-5 h-5 mr-2 text-blue-600" />
                        <span>Student Advice</span>
                      </h3>
                      <p className="text-sm text-gray-700">
                        This accommodation is suitable for students at {listing.nearestInstitution || 'nearby institutions'}.
                        Make sure to check the lease terms and if a guarantor is required.
                        Student accommodations typically have a 10-12 month lease period aligned with the academic year.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Contact Tab */}
              {activeTab === 'contact' && (
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-xl p-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-6">Contact the Landlord</h2>

                    {!currentUser ? (
                      <div className="text-center p-6 bg-white rounded-lg shadow-sm">
                        <User className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                        <h3 className="text-lg font-medium mb-2">Sign in to contact the landlord</h3>
                        <p className="text-gray-600 mb-6">You need to be signed in to send messages to property owners</p>
                        <Link
                          to="/signin"
                          className="inline-flex items-center px-6 py-3 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors"
                        >
                          Sign In
                        </Link>
                      </div>
                    ) : messageSent ? (
                      <div className="text-center p-6 bg-green-50 rounded-lg">
                        <Check className="w-12 h-12 mx-auto text-green-500 mb-4" />
                        <h3 className="text-lg font-medium mb-2">Message Sent!</h3>
                        <p className="text-gray-600">
                          Your message has been sent to the landlord. They will get back to you soon via your registered email or phone number.
                        </p>
                        <button
                          onClick={() => setMessageSent(false)}
                          className="mt-6 inline-flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                        >
                          Send Another Message
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmitMessage} className="space-y-6">
                        <div>
                          <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                            Your Message
                          </label>
                          <textarea
                            id="message"
                            value={message}
                            onChange={(e) => setMessage(e.target.value)}
                            rows={4}
                            placeholder="Hi, I am interested in this property. Is it still available? I would like to schedule a viewing."
                            className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                            required
                          />
                        </div>

                        {messageError && (
                          <div className="p-4 bg-red-50 text-red-700 rounded-lg text-sm">
                            {messageError}
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                          <div className="flex items-center gap-4">
                            <button
                              type="submit"
                              disabled={sending}
                              className="px-6 py-3 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#264653] transition-colors flex items-center disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                              {sending ? (
                                <>
                                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                  Sending...
                                </>
                              ) : (
                                <>
                                  <Mail className="w-5 h-5 mr-2" />
                                  Send Message
                                </>
                              )}
                            </button>
                            <a
                              href={`tel:+2637842286089`}
                              className="px-6 py-3 border border-[#2A9D8F] text-[#2A9D8F] rounded-lg hover:bg-[#2A9D8F] hover:text-white transition-colors flex items-center"
                            >
                              <Phone className="w-5 h-5 mr-2" />
                              Call
                            </a>
                          </div>
                          <div className="text-sm text-gray-500 flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            <span>Typical response: within 24 hours</span>
                          </div>
                        </div>
                      </form>
                    )}
                  </div>
                </div>
              )}

              {/* Virtual Tour Tab */}
              {activeTab === 'tour' && listing.virtualTourUrl && (
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold text-gray-900">360° Virtual Tour</h2>
                  <div className="aspect-video w-full rounded-xl overflow-hidden shadow-lg bg-gray-100">
                    <iframe
                      src={listing.virtualTourUrl}
                      width="100%"
                      height="100%"
                      frameBorder="0"
                      allowFullScreen
                      allow="xr-spatial-tracking; gyroscope; accelerometer"
                      title="360 Virtual Tour"
                      className="w-full h-full"
                    ></iframe>
                  </div>
                  <div className="flex justify-end">
                    <a
                      href={listing.virtualTourUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#2A9D8F] hover:underline flex items-center gap-2"
                    >
                      Open in new window <Share2 className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              )}
            </div>
          </motion.div>

          {/* Related Listings Section */}
          {relatedListings.length > 0 && (
            <div className="mt-16">
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Similar Properties You Might Like</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {relatedListings.map((item) => (
                  <motion.div
                    key={item._id}
                    whileHover={{ y: -5 }}
                    className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-all duration-300"
                  >
                    <Link to={`/listing/${item._id}`}>
                      <div className="relative">
                        <img
                          src={item.imageUrls[0]}
                          alt={item.name}
                          className="w-full h-48 object-cover"
                        />
                        <div className="absolute top-2 left-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-semibold ${item.type === 'rent'
                            ? 'bg-[#2A9D8F] text-white'
                            : 'bg-[#E76F51] text-white'
                            }`}>
                            {item.type === 'rent' ? 'For Rent' : 'For Sale'}
                          </span>
                        </div>
                      </div>
                      <div className="p-6">
                        <h3 className="text-lg font-semibold text-gray-900 mb-2 truncate">
                          {item.name}
                        </h3>
                        <div className="flex items-center text-gray-500 mb-4">
                          <MapPin className="w-4 h-4 mr-1" />
                          <p className="truncate text-sm">{item.address}</p>
                        </div>
                        <div className="flex justify-between items-center">
                          <div>
                            <span className="text-xl font-bold text-[#2A9D8F]">
                              ${item.regularPrice.toLocaleString()}
                            </span>
                            {item.type === 'rent' && (
                              <span className="text-gray-500 text-sm">/month</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 text-xs">
                            <span className="bg-gray-100 px-2 py-1 rounded-full">
                              {item.bedrooms} bed
                            </span>
                            <span className="bg-gray-100 px-2 py-1 rounded-full">
                              {item.bathrooms} bath
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Image Lightbox Modal */}
        <AnimatePresence>
          {isModalOpen && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/90 z-50 p-4 md:p-10 flex items-center justify-center"
              onClick={() => setIsModalOpen(false)}
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.9, opacity: 0 }}
                transition={{ type: 'spring', damping: 25 }}
                className="relative max-w-4xl w-full max-h-full flex flex-col"
                ref={modalRef}
                onClick={(e) => e.stopPropagation()}
              >
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="absolute top-2 right-2 z-10 p-2 bg-black/50 text-white rounded-full hover:bg-black/80 transition-colors"
                >
                  <X className="w-6 h-6" />
                </button>

                <div className="flex-1 overflow-hidden">
                  <img
                    src={listing.imageUrls[selectedImage]}
                    alt={`Property ${selectedImage + 1}`}
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="bg-black/70 p-4 mt-4 rounded-lg">
                  <div className="flex items-center justify-between text-white mb-4">
                    <button
                      onClick={() => setSelectedImage(prev => (prev > 0 ? prev - 1 : listing.imageUrls.length - 1))}
                      className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      <ChevronLeft className="w-6 h-6" />
                    </button>
                    <span>
                      {selectedImage + 1} / {listing.imageUrls.length}
                    </span>
                    <button
                      onClick={() => setSelectedImage(prev => (prev < listing.imageUrls.length - 1 ? prev + 1 : 0))}
                      className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      <ChevronRight className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="flex overflow-x-auto gap-2 pb-2">
                    {listing.imageUrls.map((url, index) => (
                      <button
                        key={index}
                        onClick={() => setSelectedImage(index)}
                        className={`flex-shrink-0 w-16 h-16 rounded-md overflow-hidden transition-all ${selectedImage === index ? 'ring-2 ring-[#2A9D8F]' : 'opacity-60 hover:opacity-100'
                          }`}
                      >
                        <img
                          src={url}
                          alt={`Thumbnail ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Schema.org JSON-LD */}
      <script type="application/ld+json">
        {JSON.stringify(ListingSchema)}
      </script>
    </>
  );
};
