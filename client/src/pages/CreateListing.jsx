/* eslint-disable no-unused-vars */
import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../config/firebase';
import { makeRequest } from '../config/api';
import { Upload, Image, X, Building, Settings, DollarSign, PlusCircle, Home } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useDropzone } from 'react-dropzone';

export const CreateListing = () => {
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.currentUser);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    propertyCategory: 'residential',
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
    studentFriendly: false,
    nearestInstitution: '',
    billsIncluded: false,
    availableFrom: '',
    virtualTourUrl: '',
  });
  const [imageUploadError, setImageUploadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (currentUser?.role !== 'landlord') {
      navigate('/');
      return;
    }
  }, [currentUser, navigate]);

  const onDrop = useCallback((acceptedFiles) => {
    setFiles(acceptedFiles);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'image/*': ['.jpeg', '.jpg', '.png', '.webp']
    },
    multiple: true,
    maxFiles: 6,
  });

  const handleImageSubmit = (e) => {
    if (files.length > 0 && files.length + formData.imageUrls.length < 7) {
      setUploading(true);
      setImageUploadError(false);
      const promises = [];

      for (let i = 0; i < files.length; i++) {
        promises.push(storeImage(files[i]));
      }
      Promise.all(promises)
        .then((urls) => {
          setFormData({
            ...formData,
            imageUrls: formData.imageUrls.concat(urls),
          });
          setImageUploadError(false);
          setUploading(false);
        })
        .catch((err) => {
          setImageUploadError('Image upload failed (2 mb max per image)');
          setUploading(false);
        });
    } else {
      setImageUploadError('You can only upload 6 images per listing');
      setUploading(false);
    }
  };

  const storeImage = async (file) => {
    return new Promise((resolve, reject) => {
      const storage = getStorage(app);
      const fileName = new Date().getTime() + file.name;
      const storageRef = ref(storage, `listings/${fileName}`);
      const uploadTask = uploadBytesResumable(storageRef, file);
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress =
            (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          console.log(`Upload is ${progress}% done`);
        },
        (error) => {
          reject(error);
        },
        () => {
          getDownloadURL(uploadTask.snapshot.ref).then((downloadURL) => {
            resolve(downloadURL);
          });
        }
      );
    });
  };

  const handleRemoveImage = (index) => {
    setFormData({
      ...formData,
      imageUrls: formData.imageUrls.filter((_, i) => i !== index),
    });
  };

  const handleChange = (e) => {
    if (e.target.name === 'propertyCategory') {
      setFormData({
        ...formData,
        propertyCategory: e.target.value
      });
    } else if (e.target.name === 'type') {
      setFormData({
        ...formData,
        type: e.target.value
      });
    } else if (e.target.id === 'sale' || e.target.id === 'rent') {
      setFormData({
        ...formData,
        type: e.target.id
      });
    } else if (
      e.target.id === 'parking' ||
      e.target.id === 'furnished' ||
      e.target.id === 'offer' ||
      e.target.id === 'billsIncluded'
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.checked
      });
    } else {
      setFormData({
        ...formData,
        [e.target.id]: e.target.value
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1)
        return setError('You must upload at least one image');
      if (+formData.regularPrice < +formData.discountPrice)
        return setError('Discount price must be lower than regular price');
      setLoading(true);
      setError(false);

      const transformedData = {
        ...formData,
        regularPrice: formData.regularPrice,
        discountPrice: formData.discountPrice,
        userRef: currentUser._id,
      };

      const res = await makeRequest('/api/listing/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transformedData),
      });
      setLoading(false);
      if (!res.ok) {
        setError(res.message || 'Failed to create listing');
        return;
      }
      navigate(`/listing/${res.data._id}`);
    } catch (error) {
      setError(error.message);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-[#2A9D8F]/5">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-[#264653] via-[#2A9D8F] to-[#287271] text-white pt-16 sm:pt-20 pb-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl font-bold mb-4">Create a New Listing</h1>
            <p className="text-xl text-white/80">Showcase your property to potential clients</p>
            <div className="mt-3 w-24 h-1 bg-[#F4A261] mx-auto rounded-full"></div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-12">
        <motion.form
          onSubmit={handleSubmit}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-8 border border-gray-200"
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left Column - Basic Information */}
            <div className="space-y-8">
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[#264653] flex items-center gap-2 border-b border-gray-200 pb-2">
                  <Building className="w-6 h-6 text-[#2A9D8F]" />
                  Property Details
                </h2>

                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-[#264653] mb-2">
                      Property Name *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., Beautiful 2BR Apartment in Downtown"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent transition bg-white placeholder-gray-400"
                      id="name"
                      maxLength="62"
                      minLength="10"
                      required
                      onChange={handleChange}
                      value={formData.name}
                    />
                    <p className="text-xs text-gray-500 mt-1">{formData.name.length}/62 characters</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#264653] mb-2">
                      Property Description *
                    </label>
                    <textarea
                      placeholder="Describe your property in detail. Include amenities, nearby attractions, and what makes it special..."
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent transition h-32 bg-white placeholder-gray-400 resize-none"
                      id="description"
                      required
                      onChange={handleChange}
                      value={formData.description}
                    />
                    <p className="text-xs text-gray-500 mt-1">{formData.description.length} characters</p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#264653] mb-2">
                      Property Address *
                    </label>
                    <input
                      type="text"
                      placeholder="e.g., 123 Main Street, New York, NY 10001"
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent transition bg-white placeholder-gray-400"
                      id="address"
                      required
                      onChange={handleChange}
                      value={formData.address}
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-[#264653] mb-2">
                      360° Virtual Tour URL (Optional)
                    </label>
                    <input
                      type="url"
                      placeholder="e.g., https://my.matterport.com/show/?m=..."
                      className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent transition bg-white placeholder-gray-400"
                      id="virtualTourUrl"
                      onChange={handleChange}
                      value={formData.virtualTourUrl}
                    />
                    <p className="text-xs text-gray-500 mt-1">Paste a link from Matterport, Kuula, or other 360 providers</p>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[#264653] flex items-center gap-2 border-b border-gray-200 pb-2">
                  <Settings className="w-6 h-6 text-[#2A9D8F]" />
                  Listing Type & Features
                </h2>

                {/* Listing Type - Radio buttons styled as cards */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-[#264653]">Listing Type</label>
                  <div className="grid grid-cols-2 gap-4">
                    <label className={`relative cursor-pointer p-4 rounded-lg border-2 transition-all duration-300 ${formData.type === 'sale'
                      ? 'border-[#2A9D8F] bg-[#2A9D8F]/10'
                      : 'border-gray-200 hover:border-[#2A9D8F]/50'
                      }`}>
                      <input
                        type="radio"
                        name="type"
                        value="sale"
                        onChange={handleChange}
                        checked={formData.type === 'sale'}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-center space-x-3">
                        <div className={`w-5 h-5 rounded-full border-2 transition-colors ${formData.type === 'sale'
                          ? 'border-[#2A9D8F] bg-[#2A9D8F]'
                          : 'border-gray-300'
                          }`}>
                          {formData.type === 'sale' && (
                            <div className="w-full h-full rounded-full bg-white scale-50"></div>
                          )}
                        </div>
                        <span className={`font-medium ${formData.type === 'sale' ? 'text-[#2A9D8F]' : 'text-[#264653]'
                          }`}>
                          For Sale
                        </span>
                      </div>
                    </label>

                    <label className={`relative cursor-pointer p-4 rounded-lg border-2 transition-all duration-300 ${formData.type === 'rent'
                      ? 'border-[#2A9D8F] bg-[#2A9D8F]/10'
                      : 'border-gray-200 hover:border-[#2A9D8F]/50'
                      }`}>
                      <input
                        type="radio"
                        name="type"
                        value="rent"
                        onChange={handleChange}
                        checked={formData.type === 'rent'}
                        className="sr-only"
                      />
                      <div className="flex items-center justify-center space-x-3">
                        <div className={`w-5 h-5 rounded-full border-2 transition-colors ${formData.type === 'rent'
                          ? 'border-[#2A9D8F] bg-[#2A9D8F]'
                          : 'border-gray-300'
                          }`}>
                          {formData.type === 'rent' && (
                            <div className="w-full h-full rounded-full bg-white scale-50"></div>
                          )}
                        </div>
                        <span className={`font-medium ${formData.type === 'rent' ? 'text-[#2A9D8F]' : 'text-[#264653]'
                          }`}>
                          For Rent
                        </span>
                      </div>
                    </label>
                  </div>
                </div>

                {/* Property Features - Modern toggle switches */}
                <div className="space-y-3">
                  <label className="block text-sm font-medium text-[#264653]">Property Features</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {[
                      { id: 'parking', label: 'Parking Available', icon: '🚗' },
                      { id: 'furnished', label: 'Furnished', icon: '🛋️' },
                      { id: 'offer', label: 'Special Offer', icon: '🏷️' }
                    ].map((feature) => (
                      <div key={feature.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200 hover:border-[#2A9D8F]/50 transition-colors">
                        <div className="flex items-center space-x-3">
                          <span className="text-xl">{feature.icon}</span>
                          <label htmlFor={feature.id} className="text-[#264653] font-medium cursor-pointer">
                            {feature.label}
                          </label>
                        </div>
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input
                            type="checkbox"
                            id={feature.id}
                            onChange={handleChange}
                            checked={formData[feature.id]}
                            className="sr-only peer"
                          />
                          <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#2A9D8F]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2A9D8F]"></div>
                        </label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[#264653] flex items-center gap-2 border-b border-gray-200 pb-2">
                  <Building className="w-6 h-6 text-[#2A9D8F]" />
                  Property Category
                </h2>

                <div className="space-y-4">
                  <label className="block text-sm font-medium text-[#264653]">Select Property Category</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <label className={`relative cursor-pointer p-6 rounded-xl border-2 transition-all duration-300 hover:shadow-lg ${formData.propertyCategory === 'residential'
                      ? 'border-[#2A9D8F] bg-[#2A9D8F]/10 shadow-lg'
                      : 'border-gray-200 hover:border-[#2A9D8F]/50 bg-white'
                      }`}>
                      <input
                        type="radio"
                        name="propertyCategory"
                        value="residential"
                        onChange={handleChange}
                        checked={formData.propertyCategory === 'residential'}
                        className="sr-only"
                      />
                      <div className="text-center space-y-3">
                        <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center transition-colors ${formData.propertyCategory === 'residential'
                          ? 'bg-[#2A9D8F] text-white'
                          : 'bg-gray-100 text-[#264653]'
                          }`}>
                          🏠
                        </div>
                        <div>
                          <h3 className={`font-semibold ${formData.propertyCategory === 'residential' ? 'text-[#2A9D8F]' : 'text-[#264653]'
                            }`}>
                            Residential
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">Houses, apartments, condos</p>
                        </div>
                      </div>
                    </label>

                    <label className={`relative cursor-pointer p-6 rounded-xl border-2 transition-all duration-300 hover:shadow-lg ${formData.propertyCategory === 'student'
                      ? 'border-[#2A9D8F] bg-[#2A9D8F]/10 shadow-lg'
                      : 'border-gray-200 hover:border-[#2A9D8F]/50 bg-white'
                      }`}>
                      <input
                        type="radio"
                        name="propertyCategory"
                        value="student"
                        onChange={handleChange}
                        checked={formData.propertyCategory === 'student'}
                        className="sr-only"
                      />
                      <div className="text-center space-y-3">
                        <div className={`w-12 h-12 mx-auto rounded-full flex items-center justify-center transition-colors ${formData.propertyCategory === 'student'
                          ? 'bg-[#2A9D8F] text-white'
                          : 'bg-gray-100 text-[#264653]'
                          }`}>
                          🎓
                        </div>
                        <div>
                          <h3 className={`font-semibold ${formData.propertyCategory === 'student' ? 'text-[#2A9D8F]' : 'text-[#264653]'
                            }`}>
                            Student Accommodation
                          </h3>
                          <p className="text-sm text-gray-600 mt-1">Near colleges & universities</p>
                        </div>
                      </div>
                    </label>
                  </div>

                  {/* Student-specific fields with animation */}
                  <AnimatePresence>
                    {formData.propertyCategory === 'student' && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.3 }}
                        className="space-y-4 mt-6 p-6 bg-gradient-to-r from-gray-50 to-[#2A9D8F]/10 rounded-xl border-l-4 border-[#2A9D8F]"
                      >
                        <h4 className="font-medium text-[#264653] flex items-center gap-2">
                          🎓 Student Accommodation Details
                        </h4>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-[#264653] mb-2">
                              Nearest Institution *
                            </label>
                            <input
                              type="text"
                              placeholder="e.g., Harvard University"
                              id="nearestInstitution"
                              value={formData.nearestInstitution}
                              onChange={handleChange}
                              className="w-full px-4 py-3 rounded-lg border border-gray-200 focus:ring-2 focus:ring-[#2A9D8F] bg-white transition-all"
                              required
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-[#264653] mb-2">
                              Available From *
                            </label>
                            <input
                              type="date"
                              id="availableFrom"
                              value={formData.availableFrom}
                              onChange={handleChange}
                              className="w-full px-4 py-3 rounded-lg border border-[gray-200] focus:ring-2 focus:ring-[#2A9D8F] bg-white transition-all"
                              required
                            />
                          </div>
                        </div>

                        <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-[gray-200] hover:border-[#EB5B38]/50 transition-colors">
                          <div className="flex items-center space-x-3">
                            <span className="text-xl">💡</span>
                            <label htmlFor="billsIncluded" className="text-[#264653] font-medium cursor-pointer">
                              Bills Included in Rent
                            </label>
                          </div>
                          <label className="relative inline-flex items-center cursor-pointer">
                            <input
                              type="checkbox"
                              id="billsIncluded"
                              onChange={handleChange}
                              checked={formData.billsIncluded}
                              className="sr-only peer"
                            />
                            <div className="relative w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-[#EB5B38]/25 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#EB5B38]"></div>
                          </label>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>

              {/* Room Configuration */}
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[#264653] flex items-center gap-2 border-b border-[gray-200] pb-2">
                  <Building className="w-6 h-6 text-[#EB5B38]" />
                  Room Configuration
                </h2>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#264653]">
                      Bedrooms
                    </label>
                    <div className="flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, bedrooms: Math.max(1, formData.bedrooms - 1) })}
                        className="w-10 h-10 rounded-full bg-[gray-200] hover:bg-[#EB5B38] hover:text-white transition-colors flex items-center justify-center"
                      >
                        -
                      </button>
                      <div className="flex-1 text-center">
                        <input
                          type="number"
                          id="bedrooms"
                          min="1"
                          max="10"
                          required
                          className="w-full px-4 py-3 rounded-lg border border-[gray-200] focus:ring-2 focus:ring-[#2A9D8F] text-center bg-white"
                          onChange={handleChange}
                          value={formData.bedrooms}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, bedrooms: Math.min(10, formData.bedrooms + 1) })}
                        className="w-10 h-10 rounded-full bg-[gray-200] hover:bg-[#EB5B38] hover:text-white transition-colors flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#264653]">
                      Bathrooms
                    </label>
                    <div className="flex items-center space-x-3">
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, bathrooms: Math.max(1, formData.bathrooms - 1) })}
                        className="w-10 h-10 rounded-full bg-[gray-200] hover:bg-[#EB5B38] hover:text-white transition-colors flex items-center justify-center"
                      >
                        -
                      </button>
                      <div className="flex-1 text-center">
                        <input
                          type="number"
                          id="bathrooms"
                          min="1"
                          max="10"
                          required
                          className="w-full px-4 py-3 rounded-lg border border-[gray-200] focus:ring-2 focus:ring-[#2A9D8F] text-center bg-white"
                          onChange={handleChange}
                          value={formData.bathrooms}
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => setFormData({ ...formData, bathrooms: Math.min(10, formData.bathrooms + 1) })}
                        className="w-10 h-10 rounded-full bg-[gray-200] hover:bg-[#EB5B38] hover:text-white transition-colors flex items-center justify-center"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[#264653] flex items-center gap-2 border-b border-[gray-200] pb-2">
                  <DollarSign className="w-6 h-6 text-[#EB5B38]" />
                  Pricing Information
                </h2>

                <div className="space-y-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium text-[#264653]">
                      {formData.type === 'rent' ? 'Monthly Rent' : 'Sale Price'} *
                    </label>
                    <div className="relative">
                      <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#264653]/60 font-semibold">
                        $
                      </div>
                      <input
                        type="number"
                        id="regularPrice"
                        min="50"
                        max="10000000"
                        required
                        className="w-full pl-8 pr-20 py-4 rounded-lg border border-[gray-200] focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent transition bg-white text-lg"
                        onChange={handleChange}
                        value={formData.regularPrice}
                        placeholder="0"
                      />
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#264653]/60 font-medium">
                        {formData.type === 'rent' ? '/ month' : ''}
                      </div>
                    </div>
                  </div>

                  {formData.offer && (
                    <motion.div
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-2"
                    >
                      <label className="block text-sm font-medium text-[#264653]">
                        Discounted Price *
                      </label>
                      <div className="relative">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-[#EB5B38] font-semibold">
                          $
                        </div>
                        <input
                          type="number"
                          id="discountPrice"
                          min="0"
                          max="10000000"
                          required
                          className="w-full pl-8 pr-20 py-4 rounded-lg border border-[#EB5B38] focus:ring-2 focus:ring-[#EB5B38] focus:border-transparent transition bg-white text-lg"
                          onChange={handleChange}
                          value={formData.discountPrice}
                          placeholder="0"
                        />
                        <div className="absolute right-4 top-1/2 -translate-y-1/2 text-[#EB5B38] font-medium">
                          {formData.type === 'rent' ? '/ month' : ''}
                        </div>
                      </div>
                      {formData.discountPrice > 0 && formData.regularPrice > 0 && (
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg border border-green-200">
                          <span className="text-green-700 font-medium">
                            You save: ${formData.regularPrice - formData.discountPrice}
                          </span>
                          <span className="text-green-600 text-sm">
                            {(((formData.regularPrice - formData.discountPrice) / formData.regularPrice) * 100).toFixed(1)}% off
                          </span>
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Images */}
            <div className="space-y-8">
              <div className="space-y-6">
                <h2 className="text-2xl font-semibold text-[#264653] flex items-center gap-2 border-b border-[gray-200] pb-2">
                  <Image className="w-6 h-6 text-[#EB5B38]" />
                  Property Images
                </h2>

                <div className="space-y-4">
                  {/* Drag & Drop Zone */}
                  <div
                    {...getRootProps()}
                    className={`border-2 border-dashed rounded-lg p-8 transition-all duration-300 cursor-pointer
                      ${isDragActive
                        ? 'border-[#EB5B38] bg-[#EB5B38]/10'
                        : 'border-[gray-200] hover:border-[#EB5B38] hover:bg-[gray-200]/30'
                      }`}
                  >
                    <input {...getInputProps()} />
                    <div className="flex flex-col items-center justify-center gap-4">
                      {isDragActive ? (
                        <>
                          <Upload className="w-16 h-16 text-[#EB5B38] animate-bounce" />
                          <p className="text-[#EB5B38] text-lg font-medium">Drop files here!</p>
                        </>
                      ) : (
                        <>
                          <div className="p-4 bg-[gray-200] rounded-full">
                            <Upload className="w-12 h-12 text-[#EB5B38]" />
                          </div>
                          <div className="text-center space-y-2">
                            <p className="text-[#264653] font-medium">
                              Drag & drop images here, or{' '}
                              <span className="text-[#2A9D8F] hover:text-[#EB5B38] transition-colors">
                                browse files
                              </span>
                            </p>
                            <p className="text-sm text-[#264653]/60">
                              Supports: JPG, JPEG, PNG, WEBP (Max 6 images)
                            </p>
                          </div>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Upload Progress and Button */}
                  {files.length > 0 && (
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-gradient-to-r from-[gray-200]/30 to-[#2A9D8F]/10 rounded-xl p-4 border border-[gray-200]"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 bg-[#2A9D8F] rounded-xl flex items-center justify-center">
                            <Image className="w-6 h-6 text-white" />
                          </div>
                          <div>
                            <p className="font-semibold text-[#264653]">
                              {files.length} {files.length === 1 ? 'file' : 'files'} ready to upload
                            </p>
                            <p className="text-sm text-[#264653]/60">
                              Click upload to add {files.length === 1 ? 'this image' : 'these images'} to your listing
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          disabled={uploading}
                          onClick={handleImageSubmit}
                          className={`px-6 py-3 rounded-xl text-sm font-semibold transition-all duration-300 flex items-center gap-2 min-w-[120px] justify-center
                            ${uploading
                              ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                              : 'bg-[#2A9D8F] text-white hover:bg-[#EB5B38] shadow-lg hover:shadow-xl transform hover:-translate-y-0.5'
                            }`}
                        >
                          {uploading ? (
                            <>
                              <div className="animate-spin w-4 h-4 border-2 border-current border-t-transparent rounded-full"></div>
                              Uploading...
                            </>
                          ) : (
                            <>
                              <Upload className="w-4 h-4" />
                              Upload
                            </>
                          )}
                        </button>
                      </div>

                      {/* Upload progress indicator */}
                      {uploading && (
                        <div className="mt-4">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div className="bg-[#2A9D8F] h-2 rounded-full animate-pulse" style={{ width: '60%' }}></div>
                          </div>
                        </div>
                      )}
                    </motion.div>
                  )}

                  {/* Error Message */}
                  {imageUploadError && (
                    <div className="p-4 bg-red-50 rounded-lg flex items-center gap-3 border border-red-100">
                      <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                        <X className="w-5 h-5 text-red-600" />
                      </div>
                      <p className="text-red-600 text-sm">{imageUploadError}</p>
                    </div>
                  )}

                  {/* Image Preview Grid */}
                  {formData.imageUrls.length > 0 && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-semibold text-[#264653] flex items-center gap-2">
                          <span className="w-6 h-6 bg-[#EB5B38] rounded-full flex items-center justify-center text-white text-sm">
                            {formData.imageUrls.length}
                          </span>
                          Uploaded Images
                        </h3>
                        <span className="text-sm text-[#264653]/60">
                          {6 - formData.imageUrls.length} more images allowed
                        </span>
                      </div>
                      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
                        {formData.imageUrls.map((url, index) => (
                          <motion.div
                            key={url}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            className="relative group rounded-xl overflow-hidden shadow-md border border-[gray-200] hover:shadow-lg transition-all duration-300"
                          >
                            <img
                              src={url}
                              alt={`Property image ${index + 1}`}
                              className="w-full h-32 object-cover transition-transform duration-300 group-hover:scale-105"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                              <div className="absolute bottom-0 left-0 right-0 p-3">
                                <button
                                  type="button"
                                  onClick={() => handleRemoveImage(index)}
                                  className="w-full px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center justify-center gap-2 text-sm font-medium"
                                >
                                  <X className="w-4 h-4" />
                                  Remove
                                </button>
                              </div>
                            </div>
                            {index === 0 && (
                              <div className="absolute top-2 left-2 px-2 py-1 bg-[#EB5B38] text-white text-xs font-medium rounded-full">
                                Main
                              </div>
                            )}
                          </motion.div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Submit Section */}
          <div className="mt-12 space-y-6">
            {/* Listing Summary Card */}
            <div className="bg-gradient-to-r from-[gray-200]/50 to-[#2A9D8F]/10 rounded-xl p-6 border border-[gray-200]">
              <h3 className="font-semibold text-[#264653] mb-4 flex items-center gap-2">
                📋 Listing Summary
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                <div className="flex justify-between">
                  <span className="text-[#264653]/60">Type:</span>
                  <span className="font-medium text-[#264653] capitalize">{formData.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#264653]/60">Category:</span>
                  <span className="font-medium text-[#264653] capitalize">{formData.propertyCategory}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#264653]/60">Images:</span>
                  <span className="font-medium text-[#264653]">{formData.imageUrls.length}/6</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#264653]/60">Bedrooms:</span>
                  <span className="font-medium text-[#264653]">{formData.bedrooms}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#264653]/60">Bathrooms:</span>
                  <span className="font-medium text-[#264653]">{formData.bathrooms}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#264653]/60">Price:</span>
                  <span className="font-medium text-[#264653]">
                    ${formData.offer && formData.discountPrice > 0 ? formData.discountPrice : formData.regularPrice}
                    {formData.type === 'rent' ? '/mo' : ''}
                  </span>
                </div>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading || uploading}
              className={`w-full py-4 px-6 rounded-xl text-lg font-semibold transition-all duration-300 transform hover:scale-[1.02] focus:scale-[0.98] shadow-lg hover:shadow-xl flex items-center justify-center gap-3
                ${loading || uploading
                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed shadow-none'
                  : 'bg-gradient-to-r from-[#2A9D8F] to-[#F4A261] text-white hover:from-[#264653] hover:to-[#E76F51]'
                }`}
            >
              {loading ? (
                <>
                  <div className="animate-spin w-6 h-6 border-3 border-current border-t-transparent rounded-full"></div>
                  Creating Your Listing...
                </>
              ) : (
                <>
                  <PlusCircle className="w-6 h-6" />
                  Create Listing
                </>
              )}
            </button>

            {/* Error Message */}
            {error && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 bg-red-50 border border-red-200 rounded-xl flex items-center gap-3"
              >
                <div className="w-8 h-8 bg-red-100 rounded-lg flex items-center justify-center">
                  <X className="w-5 h-5 text-red-600" />
                </div>
                <div>
                  <p className="text-red-800 font-medium">Error Creating Listing</p>
                  <p className="text-red-600 text-sm">{error}</p>
                </div>
              </motion.div>
            )}

            {/* Tips */}
            <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
              <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                💡 Pro Tips
              </h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Upload high-quality images to attract more potential tenants/buyers</li>
                <li>• Include detailed descriptions mentioning nearby amenities</li>
                <li>• Set competitive pricing based on local market rates</li>
                <li>• Respond quickly to inquiries to increase your success rate</li>
              </ul>
            </div>
          </div>
        </motion.form>
      </div>
    </div>
  );
};

