import { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { signOutStart, signOutSuccess } from '../redux/user/userSlice';
import { makeRequest } from '../config/api';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Menu, X, LogOut, Grid, PlusCircle, Building,
  Heart, Settings, User, ChevronDown, FileText, Zap,
  MapPin, Phone, Mail, MessageSquare, HelpCircle, 
  Shield, Bell, Star, TrendingUp, Award, Users
} from 'lucide-react';

export const Header = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isResourcesOpen, setIsResourcesOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const handleSignout = async () => {
    try {
      dispatch(signOutStart());
      await makeRequest('/api/auth/signout', { method: 'POST' });
      dispatch(signOutSuccess());
      navigate('/sign-in');
    } catch (error) {
      console.error('Signout error:', error);
      dispatch(signOutSuccess());
      navigate('/sign-in');
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (!event.target.closest('.user-menu') && !event.target.closest('.user-menu-button')) {
        setIsUserMenuOpen(false);
      }
      if (!event.target.closest('.resources-menu') && !event.target.closest('.resources-button')) {
        setIsResourcesOpen(false);
      }
      if (!event.target.closest('.notifications-menu') && !event.target.closest('.notifications-button')) {
        setIsNotificationsOpen(false);
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) setIsMenuOpen(false);
    };
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <motion.header
      className="sticky top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-lg border-b border-gray-100"
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <motion.div 
              className="w-11 h-11 bg-gradient-to-br from-[#2A9D8F] via-[#21867a] to-[#264653] rounded-xl flex items-center justify-center shadow-lg group-hover:shadow-2xl transition-all duration-300 group-hover:scale-105"
              whileHover={{ rotate: 5 }}
              transition={{ duration: 0.3 }}
            >
              <Building className="w-6 h-6 text-white" />
            </motion.div>
            <div className="hidden sm:block">
              <h1 className="text-xl font-extrabold bg-gradient-to-r from-[#264653] via-[#2A9D8F] to-[#E76F51] bg-clip-text text-transparent tracking-tight">
                EstateHub
              </h1>
              <p className="text-xs text-gray-600 -mt-1 flex items-center gap-1 font-medium">
                <Zap className="w-3 h-3 text-[#E76F51]" />
                Find Your Perfect Home
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-2">
            <NavLink
              to="/"
              className={({ isActive }) =>
                `px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white shadow-lg shadow-[#2A9D8F]/30' : 'text-gray-700 hover:bg-gray-100 hover:scale-105'
                }`
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/search"
              className={({ isActive }) =>
                `px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white shadow-lg shadow-[#2A9D8F]/30' : 'text-gray-700 hover:bg-gray-100 hover:scale-105'
                }`
              }
            >
              Properties
            </NavLink>
            
            {/* Resources Dropdown */}
            <div className="relative">
              <motion.button
                onClick={() => setIsResourcesOpen(!isResourcesOpen)}
                className="resources-button px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 text-gray-700 hover:bg-gray-100 hover:scale-105 flex items-center gap-1"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.98 }}
              >
                Resources
                <ChevronDown className={`w-4 h-4 transition-transform duration-300 ${isResourcesOpen ? 'rotate-180' : ''}`} />
              </motion.button>

              <AnimatePresence>
                {isResourcesOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 10, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                    className="resources-menu absolute left-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden"
                  >
                    <div className="px-4 py-3 bg-gradient-to-r from-[#2A9D8F]/10 to-[#264653]/10 border-b border-gray-100">
                      <p className="font-bold text-gray-900 flex items-center gap-2">
                        <Star className="w-4 h-4 text-[#E76F51]" />
                        Helpful Resources
                      </p>
                      <p className="text-xs text-gray-600 mt-1">Guides, tips & more</p>
                    </div>

                    <Link
                      to="/about"
                      onClick={() => setIsResourcesOpen(false)}
                      className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                    >
                      <HelpCircle className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                      <span className="font-medium text-gray-700 group-hover:text-gray-900">About Us</span>
                    </Link>

                    <Link
                      to="/how-it-works"
                      onClick={() => setIsResourcesOpen(false)}
                      className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                    >
                      <TrendingUp className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                      <span className="font-medium text-gray-700 group-hover:text-gray-900">How It Works</span>
                    </Link>

                    <Link
                      to="/pricing"
                      onClick={() => setIsResourcesOpen(false)}
                      className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                    >
                      <Award className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                      <span className="font-medium text-gray-700 group-hover:text-gray-900">Pricing Plans</span>
                    </Link>

                    <Link
                      to="/faq"
                      onClick={() => setIsResourcesOpen(false)}
                      className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                    >
                      <MessageSquare className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                      <span className="font-medium text-gray-700 group-hover:text-gray-900">FAQ</span>
                    </Link>

                    <div className="border-t border-gray-100 mt-2 pt-2">
                      <Link
                        to="/contact"
                        onClick={() => setIsResourcesOpen(false)}
                        className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                      >
                        <Phone className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                        <span className="font-medium text-gray-700 group-hover:text-gray-900">Contact Support</span>
                      </Link>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <NavLink
              to="/contact"
              className={({ isActive }) =>
                `px-5 py-2.5 rounded-xl font-semibold transition-all duration-300 ${isActive ? 'bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white shadow-lg shadow-[#2A9D8F]/30' : 'text-gray-700 hover:bg-gray-100 hover:scale-105'
                }`
              }
            >
              Contact
            </NavLink>
          </nav>

          {/* User Actions */}
          <div className="flex items-center space-x-3">
            {currentUser ? (
              <>
                {/* Notifications Bell */}
                <div className="relative hidden lg:block">
                  <motion.button
                    onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
                    className="notifications-button p-2.5 rounded-xl hover:bg-gray-100 transition-all duration-300 border border-transparent hover:border-gray-200 relative"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <Bell className="w-5 h-5 text-gray-600" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
                  </motion.button>

                  <AnimatePresence>
                    {isNotificationsOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="notifications-menu absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden"
                      >
                        <div className="px-4 py-3 bg-gradient-to-r from-[#2A9D8F]/10 to-[#264653]/10 border-b border-gray-100">
                          <p className="font-bold text-gray-900 flex items-center justify-between">
                            <span className="flex items-center gap-2">
                              <Bell className="w-4 h-4 text-[#2A9D8F]" />
                              Notifications
                            </span>
                            <span className="text-xs bg-red-500 text-white px-2 py-0.5 rounded-full">3</span>
                          </p>
                        </div>

                        <div className="max-h-80 overflow-y-auto">
                          <div className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100 cursor-pointer transition-colors">
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-blue-500 rounded-full mt-1.5"></div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">New property match!</p>
                                <p className="text-xs text-gray-600 mt-1">A new listing matches your search criteria</p>
                                <p className="text-xs text-gray-400 mt-1">2 hours ago</p>
                              </div>
                            </div>
                          </div>

                          <div className="px-4 py-3 hover:bg-gray-50 border-b border-gray-100 cursor-pointer transition-colors">
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-green-500 rounded-full mt-1.5"></div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">Application update</p>
                                <p className="text-xs text-gray-600 mt-1">Your application status has been updated</p>
                                <p className="text-xs text-gray-400 mt-1">5 hours ago</p>
                              </div>
                            </div>
                          </div>

                          <div className="px-4 py-3 hover:bg-gray-50 cursor-pointer transition-colors">
                            <div className="flex items-start gap-3">
                              <div className="w-2 h-2 bg-purple-500 rounded-full mt-1.5"></div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">Price drop alert!</p>
                                <p className="text-xs text-gray-600 mt-1">A property in your favorites list dropped in price</p>
                                <p className="text-xs text-gray-400 mt-1">1 day ago</p>
                              </div>
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-gray-100 px-4 py-2.5">
                          <button 
                            onClick={() => setIsNotificationsOpen(false)}
                            className="w-full text-center text-sm font-medium text-[#2A9D8F] hover:text-[#264653] transition-colors"
                          >
                            View all notifications
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                {/* Create Listing - Landlords Only */}
                {currentUser.role === 'landlord' && (
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      to="/create-listing"
                      className="hidden lg:flex items-center px-5 py-2.5 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white rounded-xl hover:from-[#264653] hover:to-[#2A9D8F] transition-all duration-300 font-semibold shadow-lg shadow-[#2A9D8F]/30 hover:shadow-xl"
                    >
                      <PlusCircle className="w-5 h-5 mr-2" />
                      Create Listing
                    </Link>
                  </motion.div>
                )}

                {/* User Menu */}
                <div className="relative">
                  <motion.button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="user-menu-button flex items-center space-x-2 px-3 py-2 rounded-xl hover:bg-gray-100 transition-all duration-300 border border-transparent hover:border-gray-200"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="w-9 h-9 rounded-full bg-gradient-to-br from-[#2A9D8F] to-[#264653] flex items-center justify-center text-white font-bold shadow-md ring-2 ring-white">
                      {currentUser.avatar ? (
                        <img
                          src={currentUser.avatar}
                          alt="Profile"
                          className="w-full h-full rounded-full object-cover"
                        />
                      ) : (
                        <span>{currentUser.username?.charAt(0).toUpperCase()}</span>
                      )}
                    </div>
                    <ChevronDown className={`w-4 h-4 text-gray-600 transition-transform duration-300 ${isUserMenuOpen ? 'rotate-180' : ''}`} />
                  </motion.button>

                  {/* Dropdown */}
                  <AnimatePresence>
                    {isUserMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        transition={{ duration: 0.2 }}
                        className="user-menu absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-gray-100 py-2 z-50 overflow-hidden"
                      >
                        <div className="px-4 py-3 bg-gradient-to-r from-[#2A9D8F]/10 to-[#264653]/10 border-b border-gray-100">
                          <p className="font-bold text-gray-900 truncate">{currentUser.username}</p>
                          <p className="text-xs text-gray-600 truncate">{currentUser.email}</p>
                          <div className="mt-2 flex items-center gap-2">
                            <div className="inline-flex items-center px-2.5 py-1 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white text-xs font-semibold rounded-full">
                              {currentUser.role === 'landlord' ? '🏠 Landlord' : currentUser.role === 'tenant' ? '👤 Tenant' : '⭐ ' + currentUser.role}
                            </div>
                            {currentUser.role === 'landlord' && (
                              <div className="inline-flex items-center px-2.5 py-1 bg-blue-100 text-blue-700 text-xs font-semibold rounded-full">
                                <Building className="w-3 h-3 mr-1" />
                                {currentUser.listingCount || 0} Listings
                              </div>
                            )}
                          </div>
                        </div>

                        <Link
                          to="/profile"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                        >
                          <User className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                          <span className="font-medium text-gray-700 group-hover:text-gray-900">My Profile</span>
                        </Link>

                        {/* Landlord-Only Links */}
                        {currentUser.role === 'landlord' && (
                          <>
                            <Link
                              to="/my-listings"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                            >
                              <Grid className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                              <span className="font-medium text-gray-700 group-hover:text-gray-900">My Listings</span>
                            </Link>
                            <Link
                              to="/applications"
                              onClick={() => setIsUserMenuOpen(false)}
                              className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                            >
                              <FileText className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                              <span className="font-medium text-gray-700 group-hover:text-gray-900">Applications</span>
                            </Link>
                          </>
                        )}

                        <Link
                          to="/favorites"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                        >
                          <Heart className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                          <span className="font-medium text-gray-700 group-hover:text-gray-900">Favorites</span>
                        </Link>

                        {/* Tenant-Only Links */}
                        {currentUser.role === 'tenant' && (
                          <Link
                            to="/my-applications"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                          >
                            <FileText className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                            <span className="font-medium text-gray-700 group-hover:text-gray-900">My Applications</span>
                          </Link>
                        )}

                        <Link
                          to="/messages"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                        >
                          <MessageSquare className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                          <span className="font-medium text-gray-700 group-hover:text-gray-900">Messages</span>
                        </Link>

                        <Link
                          to="/settings"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center px-4 py-2.5 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent transition-all duration-200 group"
                        >
                          <Settings className="w-4 h-4 mr-3 text-gray-600 group-hover:text-[#2A9D8F] transition-colors" />
                          <span className="font-medium text-gray-700 group-hover:text-gray-900">Settings</span>
                        </Link>

                        <div className="border-t border-gray-100 mt-2 pt-2">
                          <button
                            onClick={() => {
                              handleSignout();
                              setIsUserMenuOpen(false);
                            }}
                            className="flex items-center w-full px-4 py-2.5 text-red-600 hover:bg-red-50 transition-all duration-200 group rounded-lg mx-2"
                          >
                            <LogOut className="w-4 h-4 mr-3 group-hover:translate-x-1 transition-transform" />
                            <span className="font-medium">Sign Out</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </>
            ) : (
              <div className="hidden lg:flex items-center space-x-3">
                <Link to="/sign-in" className="px-5 py-2.5 text-gray-700 hover:text-[#2A9D8F] font-semibold transition-all duration-300 hover:scale-105">
                  Sign In
                </Link>
                <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                  <Link
                    to="/sign-up"
                    className="px-6 py-2.5 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white rounded-xl hover:from-[#264653] hover:to-[#2A9D8F] transition-all duration-300 font-semibold shadow-lg shadow-[#2A9D8F]/30 hover:shadow-xl hover:shadow-[#2A9D8F]/40"
                  >
                    Get Started
                  </Link>
                </motion.div>
              </div>
            )}

            {/* Mobile Menu Button */}
            {/* Mobile Menu Button */}
            <motion.button
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="lg:hidden p-2.5 text-gray-600 hover:bg-gray-100 rounded-xl transition-all duration-300"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden bg-gradient-to-b from-white to-gray-50 border-t border-gray-100"
          >
            <div className="px-4 py-4 space-y-1.5">
              <NavLink
                to="/"
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-xl font-semibold transition-all ${isActive ? 'bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white shadow-md' : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                🏠 Home
              </NavLink>
              <NavLink
                to="/search"
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-4 py-3 rounded-xl font-semibold transition-all ${isActive ? 'bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white shadow-md' : 'text-gray-700 hover:bg-gray-100'
                  }`
                }
              >
                🔍 Search Properties
              </NavLink>
              
              {/* Mobile Resources Section */}
              <div className="pt-2 mt-2 border-t border-gray-200">
                <p className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Resources</p>
                <NavLink
                  to="/about"
                  onClick={() => setIsMenuOpen(false)}
                  className={({ isActive }) =>
                    `block px-4 py-3 rounded-xl font-semibold transition-all ${isActive ? 'bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white shadow-md' : 'text-gray-700 hover:bg-gray-100'
                    }`
                  }
                >
                  ℹ️ About Us
                </NavLink>
                <Link
                  to="/how-it-works"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
                >
                  📈 How It Works
                </Link>
                <Link
                  to="/pricing"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
                >
                  💰 Pricing Plans
                </Link>
                <Link
                  to="/faq"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
                >
                  💬 FAQ
                </Link>
                <Link
                  to="/contact"
                  onClick={() => setIsMenuOpen(false)}
                  className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
                >
                  📞 Contact Support
                </Link>
              </div>

              {currentUser ? (
                <>
                  <div className="border-t border-gray-200 pt-3 mt-3 space-y-1.5">
                    <p className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">My Account</p>
                    
                    {/* Create Listing - Landlords Only */}
                    {currentUser.role === 'landlord' && (
                      <Link
                        to="/create-listing"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent rounded-xl transition-all font-medium"
                      >
                        <PlusCircle className="w-5 h-5 mr-3 text-[#2A9D8F]" />
                        Create Listing
                      </Link>
                    )}

                    <Link
                      to="/profile"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent rounded-xl transition-all font-medium"
                    >
                      <User className="w-5 h-5 mr-3 text-[#2A9D8F]" />
                      My Profile
                    </Link>

                    {/* My Listings - Landlords Only */}
                    {currentUser.role === 'landlord' && (
                      <>
                        <Link
                          to="/my-listings"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent rounded-xl transition-all font-medium"
                        >
                          <Grid className="w-5 h-5 mr-3 text-[#2A9D8F]" />
                          My Listings
                        </Link>
                        <Link
                          to="/applications"
                          onClick={() => setIsMenuOpen(false)}
                          className="flex items-center px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent rounded-xl transition-all font-medium"
                        >
                          <FileText className="w-5 h-5 mr-3 text-[#2A9D8F]" />
                          Applications
                        </Link>
                      </>
                    )}

                    {/* My Applications - Tenants Only */}
                    {currentUser.role === 'tenant' && (
                      <Link
                        to="/my-applications"
                        onClick={() => setIsMenuOpen(false)}
                        className="flex items-center px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent rounded-xl transition-all font-medium"
                      >
                        <FileText className="w-5 h-5 mr-3 text-[#2A9D8F]" />
                        My Applications
                      </Link>
                    )}

                    <Link
                      to="/favorites"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent rounded-xl transition-all font-medium"
                    >
                      <Heart className="w-5 h-5 mr-3 text-[#2A9D8F]" />
                      Favorites
                    </Link>

                    <Link
                      to="/messages"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gradient-to-r hover:from-[#2A9D8F]/10 hover:to-transparent rounded-xl transition-all font-medium"
                    >
                      <MessageSquare className="w-5 h-5 mr-3 text-[#2A9D8F]" />
                      Messages
                    </Link>

                    <button
                      onClick={() => {
                        handleSignout();
                        setIsMenuOpen(false);
                      }}
                      className="flex items-center w-full px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all font-medium"
                    >
                      <LogOut className="w-5 h-5 mr-3" />
                      Sign Out
                    </button>
                  </div>
                </>
              ) : (
                <div className="border-t border-gray-200 pt-3 mt-3 space-y-2">
                  <p className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Get Started</p>
                  <Link
                    to="/sign-in"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-3 text-center text-gray-700 hover:bg-gray-100 rounded-xl font-semibold transition-all"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/sign-up"
                    onClick={() => setIsMenuOpen(false)}
                    className="block px-4 py-3 text-center bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white rounded-xl hover:from-[#264653] hover:to-[#2A9D8F] font-semibold shadow-lg transition-all"
                  >
                    🚀 Get Started Free
                  </Link>
                  
                  {/* Quick Access for Non-Logged Users */}
                  <div className="pt-3 mt-3 border-t border-gray-200">
                    <p className="px-4 py-2 text-xs font-bold text-gray-500 uppercase tracking-wider">Quick Access</p>
                    <Link
                      to="/search?type=rent"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
                    >
                      🏘️ Browse Rentals
                    </Link>
                    <Link
                      to="/search?type=sale"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
                    >
                      🏡 Properties for Sale
                    </Link>
                    <Link
                      to="/neighborhoods"
                      onClick={() => setIsMenuOpen(false)}
                      className="flex items-center px-4 py-3 text-gray-700 hover:bg-gray-100 rounded-xl transition-all font-medium"
                    >
                      📍 Explore Neighborhoods
                    </Link>
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.header>
  );
};