/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable react/prop-types */
import { useState, useEffect, useRef } from 'react';
import { useSelector } from "react-redux";
import { getDownloadURL, getStorage, uploadBytesResumable, ref } from 'firebase/storage';
import { app } from '../config/firebase';
import { 
  updateUserStart, 
  updateUserSuccess, 
  updateUserFailure,
  deleteUserStart,
  deleteUserSuccess,
  deleteUserFailure,
  signOutStart,
  signOutSuccess,
  signOutFailure
} from '../redux/user/userSlice';
import { useDispatch } from 'react-redux';
import { 
  Camera, Mail, User, Lock, LogOut, Trash2, 
  Badge, Building, Home, List, Plus, Phone, 
  Briefcase, MapPin, Calendar, AlertCircle 
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { makeRequest } from '../config/api';
import { motion } from 'framer-motion';

const ALLOWED_FILE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB

export const Profile = () => {
  const fileRef = useRef(null);
  const currentUser = useSelector((state) => state.user.currentUser);
  const [activeTab, setActiveTab] = useState('profile');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    bio: '',
    specialization: '',
    yearsOfExperience: '',
    listings: 0,
    deals: 0,
    avatar: ''
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [file, setFile] = useState(undefined);
  const [filePerc, setFilePerc] = useState(0);
  const [fileUploadError, setFileUploadError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [deleteConfirmation, setDeleteConfirmation] = useState(false);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [showListingsError, setShowListingsError] = useState(false);

  // New state for additional features
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [showSuccessToast, setShowSuccessToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [toastType, setToastType] = useState('success');

  const [stats, setStats] = useState({
    activeListings: 0,
    totalDeals: 0,
    yearsOfExperience: 0
  });

  // Initialize form data with user data
  useEffect(() => {
    if (currentUser) {
      setFormData(prevData => ({
        ...prevData,
        username: currentUser.username || '',
        email: currentUser.email || '',
        bio: currentUser.bio || '',
        specialization: currentUser.specialization || '',
        yearsOfExperience: currentUser.yearsOfExperience || '',
        listings: currentUser.listings || 0,
        deals: currentUser.deals || 0,
        avatar: currentUser.avatar || ''
      }));
    }
  }, [currentUser]);

  // Add this function to fetch user stats
  const handleFetchStats = async () => {
    if (currentUser.role !== 'landlord') {
      // Show error message or redirect
      setError('Only landlords can view stats');
      return;
    }
    
    try {
      const res = await makeRequest(`/api/user/stats/${currentUser._id}`);
      
      if (!res.ok) {
        throw new Error(res.message || 'Failed to fetch stats');
      }
      
      setStats({
        activeListings: res.data.activeListings || 0,
        totalDeals: res.data.totalDeals || 0,
        yearsOfExperience: res.data.yearsOfExperience || 0
      });
    } catch (error) {
      console.error('Error fetching user stats:', error);
    }
  };

  // Add this to your useEffect
  useEffect(() => {
    if (currentUser) {
      handleFetchStats();
    }
  }, [currentUser]);

  // Validate file before upload
  const validateFile = (file) => {
    if (!file) return 'No file selected';
    if (!ALLOWED_FILE_TYPES.includes(file.type)) {
      return 'Invalid file type. Please upload a JPEG, PNG, or WebP image.';
    }
    if (file.size > MAX_FILE_SIZE) {
      return 'File is too large. Maximum size is 5MB.';
    }
    return null;
  };

  useEffect(() => {
    if (file) {
      const error = validateFile(file);
      if (error) {
        setFileUploadError(error);
        setFile(undefined);
        return;
      }
      handleFileUpload(file);
    }
  }, [file]);

  const handleFileUpload = (file) => {
    const storage = getStorage(app);
    const fileName = `${currentUser._id}-${new Date().getTime()}-${file.name}`;
    const storageRef = ref(storage, `avatars/${fileName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    setIsUploading(true);
    setFileUploadError(null);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        setFilePerc(Math.round(progress));
      },
      (error) => {
        setFileUploadError(`Upload failed: ${error.message}`);
        setIsUploading(false);
        setFile(undefined);
      },
      () => {
        getDownloadURL(uploadTask.snapshot.ref)
          .then((downloadURL) => {
            setFormData(prev => ({
              ...prev,
              avatar: downloadURL
            }));
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 3000);
          })
          .catch((error) => {
            setFileUploadError(`Failed to get download URL: ${error.message}`);
          })
          .finally(() => {
            setIsUploading(false);
            setFilePerc(0);
            setFile(undefined);
          });
      }
    );
  };

  const handleChange = (e) => {
    const { id, value, type } = e.target;
    
    if (type === 'number') {
      // Ensure number inputs are non-negative
      const numValue = Math.max(0, parseInt(value) || 0);
      setFormData(prev => ({
        ...prev,
        [id]: numValue
      }));
    } else {
      setFormData(prev => ({
        ...prev,
        [id]: value
      }));
    }
  };

  const validateForm = () => {
    if (!formData.username.trim()) return 'Username is required';
    if (!formData.email.trim()) return 'Email is required';
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      return 'Invalid email format';
    }
    if (formData.password && formData.password.length < 6) {
      return 'Password must be at least 6 characters long';
    }
    return null;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      setLoading(false);
      return;
    }

    try {
      dispatch(updateUserStart());

      // Only send password if it's been changed
      const dataToUpdate = { ...formData };
      if (!dataToUpdate.password) {
        delete dataToUpdate.password;
      }

      const res = await makeRequest(`/api/user/update/${currentUser._id}`, {
        method: 'POST',
        body: JSON.stringify(dataToUpdate)
      });

      if (!res.ok) {
        throw new Error(res.message || 'Failed to update user');
      }

      // Create a merged user object that combines the current user data with the updates
      const updatedUser = {
        ...currentUser,
        ...res.data.user // Assuming your API returns the updated user data in a 'user' property
      };

      // Dispatch the success action with the complete user object
      dispatch(updateUserSuccess(updatedUser));
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      dispatch(updateUserFailure(error.message));
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteUser = async () => {
    try {
      setLoading(true);
      const res = await makeRequest(`/api/user/delete/${currentUser._id}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      
      if (!res.ok) {
        throw new Error(res.message || 'Failed to delete account');
      }

      if (res.data.success) {
        dispatch(deleteUserSuccess());
        navigate('/');
      } else {
        setError(res.data.message);
      }
    } catch (error) {
      console.error('Delete error:', error);
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = async () => {
    try {
      dispatch(signOutStart());
      setLoading(true);

      const res = await makeRequest('/api/user/signout');
      console.log('Response:', res);
      console.log('Response Data:', res.data);

      if (!res.ok) {
        throw new Error(res.message || 'Failed to sign out');
      }

      dispatch(signOutSuccess());
      navigate('/login');
    } catch (error) {
      dispatch(signOutFailure(error.message));
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };


  const StatCard = ({ icon: Icon, title, value, color }) => (
    <div className={`bg-white p-6 rounded-lg shadow-md transform hover:scale-105 transition-all duration-300 border-t-4 ${color}`}>
      <div className="flex items-center">
        <div className="mr-4">
          <Icon className={`h-8 w-8 ${color === 'bg-[#2A9D8F]' ? 'text-[#2A9D8F]' : color === 'bg-[#E76F51]' ? 'text-[#E76F51]' : 'text-[#264653]'}`} />
        </div>
        <div>
          <p className="text-sm text-gray-500">{title}</p>
          <p className="text-2xl font-bold">{value}</p>
        </div>
      </div>
    </div>
  );

  const handleShowListings = async () => {
    try {
      setLoading(true);
      setShowListingsError(false);
      
      const res = await makeRequest(`/api/user/listings/${currentUser._id}`);
      
      if (!res.ok) {
        throw new Error(res.message || 'Failed to fetch listings');
      }
      
      navigate('/my-listings', { 
        state: { 
          listings: res.data.listings,
          totalListings: res.data.listings.length 
        } 
      });
    } catch (error) {
      setShowListingsError(true);
      setError('Failed to fetch listings. Please try again later.');
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to show toast
  const showToast = (message, type = 'success') => {
    setToastMessage(message);
    setToastType(type);
    setShowSuccessToast(true);
    setTimeout(() => setShowSuccessToast(false), 3000);
  };

  // Protected route check
  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
    }
  }, [currentUser, navigate]);

  if (!currentUser) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#264653] to-[#2A9D8F] text-white pt-16 sm:pt-20 pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row items-center gap-8"
          >
            {/* Profile Image */}
            <div className="relative">
              <div className="relative">
                <img
                  src={formData.avatar || currentUser.avatar}
                  alt="profile"
                  className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                />
                <button
                  onClick={() => fileRef.current.click()}
                  className="absolute bottom-0 right-0 bg-white text-[#2A9D8F] p-2 rounded-full hover:bg-[#2A9D8F] hover:text-white transition-colors shadow-md"
                >
                  <Camera className="w-5 h-5" />
                </button>
                <input
                  onChange={(e) => setFile(e.target.files[0])}
                  type="file"
                  ref={fileRef}
                  hidden
                  accept="image/*"
                />
              </div>
              {fileUploadError && (
                <span className="absolute -bottom-6 left-0 text-red-400 text-sm">{fileUploadError}</span>
              )}
              {isUploading && (
                <div className="absolute inset-0 bg-black bg-opacity-50 rounded-full flex items-center justify-center">
                  <div className="loading-spinner"></div>
                </div>
              )}
            </div>

            {/* Profile Info */}
            <div className="text-center md:text-left">
              <h1 className="text-4xl font-bold mb-2">{formData.username}</h1>
              <p className="text-xl text-gray-200 mb-4">{formData.specialization || 'Real Estate Professional'}</p>
              <div className="flex flex-wrap gap-4 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  <span>Joined {new Date(currentUser.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  <span>{formData.location || 'Location not set'}</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.6 }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6"
        >
          <StatCard
            icon={Building}
            title="Active Listings"
            value={stats.activeListings}
            color="border-[#2A9D8F]"
          />
          <StatCard
            icon={Badge}
            title="Years Experience"
            value={stats.yearsOfExperience}
            color="border-[#E76F51]"
          />
          <StatCard
            icon={Home}
            title="Closed Deals"
            value={stats.totalDeals}
            color="border-[#264653]"
          />
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.6 }}
          className="bg-white rounded-xl shadow-lg overflow-hidden"
        >
          {/* Tabs */}
          <div className="flex border-b">
            <TabButton
              active={activeTab === 'profile'}
              onClick={() => setActiveTab('profile')}
              icon={User}
              label="Profile Details"
            />
            <TabButton
              active={activeTab === 'security'}
              onClick={() => setActiveTab('security')}
              icon={Lock}
              label="Security"
            />
          </div>

          {/* Form Content */}
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {activeTab === 'profile' ? (
                <ProfileTab formData={formData} handleChange={handleChange} />
              ) : (
                <SecurityTab formData={formData} handleChange={handleChange} />
              )}

              {/* Action Buttons */}
              <div className="flex flex-wrap gap-4 pt-6 border-t border-gray-200">
                <ActionButton
                  onClick={handleSubmit}
                  disabled={loading || isUploading}
                  icon={loading ? null : User}
                  label={loading ? 'Saving...' : 'Save Changes'}
                  primary
                />
                <ActionButton
                  onClick={handleShowListings}
                  disabled={loading}
                  icon={List}
                  label="View Listings"
                  secondary
                />
                <ActionButton
                  as={Link}
                  to="/create-listing"
                  icon={Plus}
                  label="Create Listing"
                  primary
                />
              </div>
            </form>
          </div>
        </motion.div>

        {/* Danger Zone */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6, duration: 0.6 }}
          className="mt-8 bg-red-50 rounded-xl p-6"
        >
          <h3 className="text-lg font-semibold text-red-700 mb-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5" />
            Danger Zone
          </h3>
          <div className="flex flex-wrap gap-4">
            <button
              onClick={handleSignOut}
              className="flex items-center px-4 py-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sign Out
            </button>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="flex items-center px-4 py-2 text-red-600 hover:bg-red-100 rounded-lg transition-colors"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete Account
            </button>
          </div>
        </motion.div>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteModal && (
        <DeleteModal
          onConfirm={handleDeleteUser}
          onCancel={() => setShowDeleteModal(false)}
        />
      )}

      {/* Toast Messages */}
      {showSuccessToast && (
        <Toast message={toastMessage} type={toastType} />
      )}
    </div>
  );
};

// Component for tab buttons
const TabButton = ({ active, onClick, icon: Icon, label }) => (
  <button
    onClick={onClick}
    className={`flex items-center px-6 py-4 ${
      active
        ? 'text-[#2A9D8F] border-b-2 border-[#2A9D8F]'
        : 'text-gray-500 hover:text-gray-700'
    }`}
  >
    <Icon className="w-4 h-4 mr-2" />
    {label}
  </button>
);

// Component for action buttons
const ActionButton = ({ onClick, disabled, icon: Icon, label, primary, secondary, as: Component = 'button', to }) => (
  <Component
    onClick={onClick}
    disabled={disabled}
    to={to}
    className={`flex items-center px-4 py-2 rounded-lg transition-colors ${
      primary
        ? 'bg-[#2A9D8F] text-white hover:bg-[#264653]'
        : secondary
        ? 'bg-[#E76F51] text-white hover:bg-[#F4A261]'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
  >
    {Icon && <Icon className="w-4 h-4 mr-2" />}
    {label}
  </Component>
);

// Component for profile tab content
const ProfileTab = ({ formData, handleChange }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
    <InputField
      id="username"
      label="Username"
      icon={User}
      value={formData.username}
      onChange={handleChange}
    />
    <InputField
      id="email"
      label="Email"
      icon={Mail}
      value={formData.email}
      onChange={handleChange}
      type="email"
    />
    <InputField
      id="phone"
      label="Phone"
      icon={Phone}
      value={formData.phone}
      onChange={handleChange}
      type="tel"
    />
    <InputField
      id="specialization"
      label="Specialization"
      icon={Briefcase}
      value={formData.specialization}
      onChange={handleChange}
    />
    <div className="col-span-full">
      <label className="block text-sm font-medium text-gray-700 mb-1">
        Bio
      </label>
      <textarea
        id="bio"
        value={formData.bio}
        onChange={handleChange}
        rows={4}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
      />
    </div>
  </div>
);

// Component for security tab content
const SecurityTab = ({ formData, handleChange }) => (
  <div className="space-y-6">
    <InputField
      id="currentPassword"
      label="Current Password"
      icon={Lock}
      type="password"
      value={formData.currentPassword || ''}
      onChange={handleChange}
    />
    <InputField
      id="newPassword"
      label="New Password"
      icon={Lock}
      type="password"
      value={formData.newPassword || ''}
      onChange={handleChange}
    />
    <InputField
      id="confirmPassword"
      label="Confirm New Password"
      icon={Lock}
      type="password"
      value={formData.confirmPassword || ''}
      onChange={handleChange}
    />
  </div>
);

// Component for input fields
const InputField = ({ id, label, icon: Icon, value, onChange, type = 'text' }) => (
  <div>
    <label htmlFor={id} className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Icon className="h-5 w-5 text-gray-400" />
      </div>
      <input
        type={type}
        id={id}
        value={value}
        onChange={onChange}
        className="pl-10 w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
      />
    </div>
  </div>
);

// Component for delete confirmation modal
const DeleteModal = ({ onConfirm, onCancel }) => (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-white rounded-xl p-6 max-w-md w-full"
    >
      <h3 className="text-xl font-bold text-gray-900 mb-4">Delete Account</h3>
      <p className="text-gray-600 mb-6">
        Are you sure you want to delete your account? This action cannot be undone.
      </p>
      <div className="flex justify-end gap-4">
        <button
          onClick={onCancel}
          className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          Cancel
        </button>
        <button
          onClick={onConfirm}
          className="px-4 py-2 bg-red-600 text-white hover:bg-red-700 rounded-lg transition-colors"
        >
          Delete Account
        </button>
      </div>
    </motion.div>
  </div>
);

// Component for toast messages
const Toast = ({ message, type = 'success' }) => (
  <motion.div
    initial={{ opacity: 0, y: 50 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: 50 }}
    className={`fixed bottom-4 right-4 px-6 py-3 rounded-lg shadow-lg ${
      type === 'success' ? 'bg-green-500' : 'bg-red-500'
    } text-white`}
  >
    {message}
  </motion.div>
);