/* eslint-disable react/prop-types */
/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { makeRequest } from '../config/api';
import { motion } from 'framer-motion';
import { ListingSkeleton } from '../components/ListingSkeleton';
import {
  TrendingUp,
  Award,
  Clock,
  Building,
  MapPin,
  DollarSign,
  Heart,
  Eye,
  ArrowRight,
  PlayCircle,
  CheckCircle,
  Wifi,
  Car,
  Coffee,
  Dumbbell,
  Shield,
  Users,
  Zap,
  Star,
  Search,
  ChevronDown,
  GraduationCap,
  Home as HomeIcon,
  Key
} from 'lucide-react';
import { useSelector } from 'react-redux';

export const Home = () => {
  const [saleListings, setSaleListings] = useState([]);
  const [rentListings, setRentListings] = useState([]);
  const [studentListings, setStudentListings] = useState([]);
  const [featuredListings, setFeaturedListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPropertyType, setSelectedPropertyType] = useState('');
  const [selectedLocation, setSelectedLocation] = useState('');
  const [priceRange, setPriceRange] = useState('');
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.currentUser);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const response = await makeRequest('/api/listing/get');

        if (!response.ok) {
          throw new Error(response.message || 'Failed to fetch listings');
        }

        const sortedListings = response.data.sort((a, b) =>
          new Date(b.createdAt) - new Date(a.createdAt)
        );

        setFeaturedListings(sortedListings.slice(0, 6));

        if (currentUser?.role === 'landlord') {
          setSaleListings(sortedListings.filter(listing => listing.type === 'sale').slice(0, 6));
          setRentListings([]);
          setStudentListings([]);
        } else if (currentUser?.role === 'student') {
          const studentListings = sortedListings.filter(listing =>
            listing.propertyCategory === 'student' &&
            listing.nearestInstitution === currentUser.university
          );
          setStudentListings(studentListings.slice(0, 6));
          setRentListings([]);
          setSaleListings([]);
        } else {
          setSaleListings(sortedListings.filter(listing => listing.type === 'sale').slice(0, 6));
          setRentListings(sortedListings.filter(listing =>
            listing.type === 'rent' &&
            listing.propertyCategory === 'residential'
          ).slice(0, 6));
          setStudentListings(sortedListings.filter(listing =>
            listing.propertyCategory === 'student'
          ).slice(0, 4));
        }
        setLoading(false);
      } catch (error) {
        console.error('Failed to fetch listings:', error);
        setLoading(false);
      }
    };

    fetchListings();
  }, [currentUser]);

  const handleSearch = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams();
    if (searchTerm) urlParams.set('searchTerm', searchTerm);
    if (selectedPropertyType) urlParams.set('type', selectedPropertyType);
    if (selectedLocation) urlParams.set('location', selectedLocation);
    if (priceRange) urlParams.set('priceRange', priceRange);
    navigate(`/search?${urlParams.toString()}`);
  };

  const services = [
    {
      icon: HomeIcon,
      title: "Buy a Home",
      color: "#2A9D8F",
      description: "Find your dream home from our extensive collection of properties for sale.",
      features: ["Verified listings", "Virtual tours", "Expert guidance"],
      link: "/search?type=sale"
    },
    {
      icon: Key,
      title: "Rent a Property",
      color: "#E76F51",
      description: "Explore rental properties that fit your lifestyle and budget.",
      features: ["Instant booking", "Flexible terms", "Quality assured"],
      link: "/search?type=rent"
    },
    {
      icon: TrendingUp,
      title: "Sell Your Home",
      color: "#264653",
      description: "List your property and reach thousands of potential buyers.",
      features: ["Free listing", "Professional photos", "Marketing support"],
      link: "/create-listing"
    },
    {
      icon: GraduationCap,
      title: "Student Housing",
      color: "#F4A261",
      description: "Find the perfect student housing near your college or university.",
      features: ["Near campus", "Student-friendly", "Shared options"],
      link: "/search?category=student"
    }
  ];

  const stats = [
    { number: "50k+", label: "Properties Listed", icon: Building },
    { number: "25k+", label: "Happy Customers", icon: Users },
    { number: "500+", label: "Cities Covered", icon: MapPin },
    { number: "99%", label: "Satisfaction", icon: Star }
  ];

  const features = [
    {
      icon: Shield,
      title: "Verified Properties",
      description: "All properties are verified and quality checked before listing"
    },
    {
      icon: Zap,
      title: "Instant Search",
      description: "Find your perfect property with our advanced search technology"
    },
    {
      icon: Users,
      title: "Expert Support",
      description: "Get help from our team of real estate experts 24/7"
    },
    {
      icon: Award,
      title: "Best Prices",
      description: "Competitive pricing with no hidden fees or commissions"
    }
  ];

  const amenities = [
    { icon: Wifi, name: "High-Speed Internet" },
    { icon: Car, name: "Parking Available" },
    { icon: Coffee, name: "Modern Kitchen" },
    { icon: Dumbbell, name: "Fitness Center" }
  ];

  const fadeInUp = {
    initial: { opacity: 0, y: 20 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.6 }
  };

  const staggerContainer = {
    animate: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const PropertyCard = ({ listing }) => (
    <motion.div
      variants={fadeInUp}
      whileHover={{ y: -10 }}
      className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-2xl transition-all duration-300 border border-gray-100"
    >
      <Link to={`/listing/${listing._id}`}>
        <div className="relative aspect-[4/3] overflow-hidden">
          <img
            src={listing.imageUrls[0]}
            alt={listing.name}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

          <div className="absolute top-4 left-4 flex gap-2">
            <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white shadow-lg ${listing.type === 'rent' ? 'bg-[#E76F51]' : 'bg-[#2A9D8F]'
              }`}>
              {listing.type === 'rent' ? 'For Rent' : 'For Sale'}
            </span>
            {listing.offer && (
              <span className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-[#F4A261] text-white shadow-lg">
                Offer
              </span>
            )}
          </div>

          <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-4 group-hover:translate-y-0">
            <button className="p-2 bg-white rounded-full text-gray-700 hover:text-[#E76F51] transition-colors shadow-lg">
              <Heart className="w-4 h-4" />
            </button>
            <button className="p-2 bg-white rounded-full text-gray-700 hover:text-[#2A9D8F] transition-colors shadow-lg">
              <Eye className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="p-5">
          <div className="flex justify-between items-start mb-2">
            <h3 className="text-lg font-bold text-gray-900 line-clamp-1 group-hover:text-[#2A9D8F] transition-colors">
              {listing.name}
            </h3>
            <div className="flex items-center gap-1 text-yellow-500 bg-yellow-50 px-2 py-1 rounded-md">
              <Star className="w-3 h-3 fill-current" />
              <span className="text-xs font-bold">4.8</span>
            </div>
          </div>

          <div className="flex items-center text-gray-500 text-sm mb-4">
            <MapPin className="w-4 h-4 mr-1 text-[#2A9D8F]" />
            <p className="truncate">{listing.address}</p>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-100">
            <div>
              <span className="text-xl font-bold text-[#264653]">
                ${listing.regularPrice.toLocaleString()}
              </span>
              {listing.type === 'rent' && <span className="text-gray-400 text-sm font-medium">/mo</span>}
            </div>
            <div className="flex gap-3 text-gray-400 text-sm">
              <div className="flex items-center gap-1" title="Bedrooms">
                <Building className="w-4 h-4" />
                <span>{listing.bedrooms}</span>
              </div>
              <div className="flex items-center gap-1" title="Bathrooms">
                <div className="w-4 h-4 flex items-center justify-center font-serif italic">B</div>
                <span>{listing.bathrooms}</span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    </motion.div>
  );

  const ListingSection = ({ title, listings, type, subtitle }) => (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      className="py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">{title}</h2>
            {subtitle && <p className="text-gray-500 text-lg">{subtitle}</p>}
          </div>
          {type && (
            <Link
              to={`/search?type=${type}`}
              className="group flex items-center gap-2 text-[#2A9D8F] font-semibold hover:text-[#264653] transition-colors"
            >
              View All
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
          )}
        </div>

        {loading ? (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...Array(3)].map((_, index) => (
              <ListingSkeleton key={index} />
            ))}
          </div>
        ) : listings.length > 0 ? (
          <motion.div
            className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {listings.map((listing) => (
              <PropertyCard key={listing._id} listing={listing} />
            ))}
          </motion.div>
        ) : (
          <div className="text-center py-20 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <Building className="w-12 h-12 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900">No properties found</h3>
            <p className="text-gray-500">Check back later for new listings</p>
          </div>
        )}
      </div>
    </motion.section>
  );

  return (
    <div className="bg-white min-h-screen w-full overflow-x-hidden font-sans">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center overflow-hidden bg-[#264653]">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1600596542815-2495db9dc2c3?ixlib=rb-4.0.3&auto=format&fit=crop&w=2560&q=80"
            alt="Luxury Home"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#264653]/90 via-[#264653]/70 to-[#264653]/90" />
        </div>

        {/* Hero Content */}
        <div className="relative z-10 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-white/10 backdrop-blur-md border border-white/20 text-white/90 text-sm font-medium mb-6">
              #1 Real Estate Platform
            </span>
            <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-white mb-6 leading-tight tracking-tight">
              Find Your <span className="text-[#2A9D8F]">Dream Home</span><br />
              Live Your Best Life
            </h1>
            <p className="text-lg sm:text-xl text-gray-300 mb-10 max-w-2xl mx-auto leading-relaxed">
              Discover a wide range of properties that suit your lifestyle. From cozy apartments to luxury villas, we have it all.
            </p>

            {/* Search Bar */}
            <div className="max-w-4xl mx-auto bg-white/10 backdrop-blur-lg rounded-3xl p-4 border border-white/20 shadow-2xl">
              <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative group">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400 group-focus-within:text-[#2A9D8F] transition-colors" />
                  </div>
                  <input
                    type="text"
                    placeholder="Search by location, property type..."
                    className="w-full pl-11 pr-4 py-4 bg-white/90 rounded-2xl text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] transition-all"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>

                <div className="flex gap-4">
                  <select
                    value={selectedPropertyType}
                    onChange={(e) => setSelectedPropertyType(e.target.value)}
                    className="px-6 py-4 bg-white/90 rounded-2xl text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#2A9D8F] cursor-pointer hover:bg-white transition-colors appearance-none"
                  >
                    <option value="">Type</option>
                    <option value="apartment">Apartment</option>
                    <option value="house">House</option>
                    <option value="condo">Condo</option>
                    <option value="student">Student</option>
                  </select>

                  <button
                    type="submit"
                    className="px-8 py-4 bg-[#2A9D8F] hover:bg-[#21867a] text-white font-bold rounded-2xl transition-all transform hover:scale-105 shadow-lg flex items-center gap-2"
                  >
                    Search
                    <ArrowRight className="w-5 h-5" />
                  </button>
                </div>
              </form>
            </div>

            {/* Quick Stats */}
            <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-8 max-w-4xl mx-auto border-t border-white/10 pt-8">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <p className="text-3xl font-bold text-white mb-1">{stat.number}</p>
                  <p className="text-sm text-gray-400">{stat.label}</p>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Services Section */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Services</h2>
            <p className="text-gray-600 text-lg">Everything you need to buy, sell, or rent a property, all in one place.</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {services.map((service, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white p-8 rounded-3xl shadow-sm hover:shadow-xl transition-all duration-300 group border border-gray-100"
              >
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform group-hover:scale-110"
                  style={{ backgroundColor: `${service.color}15` }}
                >
                  <service.icon className="w-7 h-7" style={{ color: service.color }} />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{service.title}</h3>
                <p className="text-gray-500 mb-6 leading-relaxed">{service.description}</p>
                <Link
                  to={service.link}
                  className="inline-flex items-center text-sm font-semibold hover:underline"
                  style={{ color: service.color }}
                >
                  Learn More <ArrowRight className="w-4 h-4 ml-1" />
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Listings */}
      {featuredListings.length > 0 && (
        <ListingSection
          title="Featured Properties"
          subtitle="Hand-picked properties just for you"
          listings={featuredListings}
        />
      )}

      {/* Why Choose Us */}
      <section className="py-24 bg-[#264653] text-white overflow-hidden relative">
        <div className="absolute top-0 right-0 w-1/2 h-full bg-[#2A9D8F]/10 skew-x-12 transform translate-x-20" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">Why Choose EstateHub?</h2>
              <p className="text-gray-300 text-lg mb-10 leading-relaxed">
                We provide a seamless real estate experience with verified listings, expert support, and transparent pricing. Your journey to finding the perfect property starts here.
              </p>

              <div className="grid sm:grid-cols-2 gap-8">
                {features.map((feature, index) => (
                  <div key={index} className="flex gap-4">
                    <div className="flex-shrink-0">
                      <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-[#2A9D8F]">
                        <feature.icon className="w-6 h-6" />
                      </div>
                    </div>
                    <div>
                      <h3 className="font-bold text-lg mb-2">{feature.title}</h3>
                      <p className="text-sm text-gray-400">{feature.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="relative">
              <div className="absolute inset-0 bg-[#2A9D8F] rounded-3xl transform rotate-3 opacity-20" />
              <img
                src="https://images.unsplash.com/photo-1564013799919-ab600027ffc6?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
                alt="Modern Interior"
                className="relative rounded-3xl shadow-2xl transform -rotate-3 hover:rotate-0 transition-transform duration-500"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Categories / Listings */}
      {saleListings.length > 0 && (
        <ListingSection
          title="Latest for Sale"
          listings={saleListings}
          type="sale"
        />
      )}

      {rentListings.length > 0 && (
        <ListingSection
          title="Latest for Rent"
          listings={rentListings}
          type="rent"
        />
      )}

      {/* CTA Section */}
      <section className="py-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#2A9D8F] rounded-[3rem] p-12 md:p-20 text-center relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-full bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10" />

            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Ready to Find Your Place?</h2>
              <p className="text-white/90 text-lg md:text-xl mb-10 max-w-2xl mx-auto">
                Join thousands of satisfied customers who found their dream home with us.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  to="/search"
                  className="px-8 py-4 bg-white text-[#2A9D8F] font-bold rounded-2xl hover:bg-gray-100 transition-colors shadow-lg"
                >
                  Start Searching
                </Link>
                <Link
                  to="/create-listing"
                  className="px-8 py-4 bg-[#264653] text-white font-bold rounded-2xl hover:bg-[#1e3842] transition-colors shadow-lg"
                >
                  List Your Property
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
