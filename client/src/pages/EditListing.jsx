import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  getDownloadURL,
  getStorage,
  ref,
  uploadBytesResumable,
} from 'firebase/storage';
import { app } from '../config/firebase';
import { makeRequest } from '../config/api';

export const EditListing = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.currentUser);
  const [files, setFiles] = useState([]);
  const [formData, setFormData] = useState({
    imageUrls: [],
    name: '',
    description: '',
    address: '',
    type: 'rent',
    bedrooms: 1,
    bathrooms: 1,
    regularPrice: 50,
    discountPrice: 0,
    offer: false,
    parking: false,
    furnished: false,
    virtualTourUrl: '',
  });
  const [imageUploadError, setImageUploadError] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(false);
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetchListing = async () => {
      try {
        const res = await makeRequest(`/api/listing/get/${id}`);

        if (!res.ok) throw new Error(res.message);

        if (res.data.userRef !== currentUser._id) {
          throw new Error('You can only edit your own listings');
        }

        setFormData({
          ...res.data,
          regularPrice: res.data.regularprice || res.data.regularPrice,
          discountPrice: res.data.discountedprice || res.data.discountPrice,
          virtualTourUrl: res.data.virtualTourUrl || '',
        });
      } catch (err) {
        setError(err.message);
        setTimeout(() => navigate('/'), 3000);
      } finally {
        setInitialLoading(false);
      }
    };

    fetchListing();
  }, [id, currentUser._id, navigate]);

  const handleImageSubmit = () => {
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
        .catch(() => {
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
    if (e.target.id === 'sale' || e.target.id === 'rent') {
      setFormData({
        ...formData,
        type: e.target.id,
      });
    }

    if (
      e.target.id === 'parking' ||
      e.target.id === 'furnished' ||
      e.target.id === 'offer'
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.checked,
      });
    }

    if (
      e.target.type === 'number' ||
      e.target.type === 'text' ||
      e.target.type === 'textarea'
    ) {
      setFormData({
        ...formData,
        [e.target.id]: e.target.value,
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (formData.imageUrls.length < 1) {
        return setError('You must upload at least one image');
      }
      if (+formData.regularPrice < +formData.discountPrice) {
        return setError('Discount price must be lower than regular price');
      }

      setLoading(true);
      setError(false);

      const transformedData = {
        ...formData,
        regularPrice: +formData.regularPrice,
        discountPrice: +formData.discountPrice,
        bedrooms: +formData.bedrooms,
        bathrooms: +formData.bathrooms,
        userRef: currentUser._id,
      };

      const res = await makeRequest(`/api/listing/update/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(transformedData),
      });

      if (!res.ok) {
        throw new Error(res.message || 'Failed to update listing');
      }

      navigate(`/listing/${id}`);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  if (initialLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-blue-500 border-t-transparent"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-2xl mx-auto bg-red-50 text-red-600 p-4 rounded-lg text-center">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-5xl mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 text-center mb-10">
          Edit Listing
        </h1>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column - Basic Information */}
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Basic Information
                </label>
                <input
                  type="text"
                  placeholder="Property Name"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  id="name"
                  maxLength="62"
                  minLength="10"
                  required
                  onChange={handleChange}
                  value={formData.name}
                />
                <textarea
                  placeholder="Property Description"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition h-32"
                  id="description"
                  required
                  onChange={handleChange}
                  value={formData.description}
                />
                <input
                  type="text"
                  placeholder="Property Address"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  id="address"
                  required
                  onChange={handleChange}
                  value={formData.address}
                />
                <input
                  type="url"
                  placeholder="360° Virtual Tour URL (Optional)"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  id="virtualTourUrl"
                  onChange={handleChange}
                  value={formData.virtualTourUrl}
                />
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Property Features
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="sale"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      onChange={handleChange}
                      checked={formData.type === 'sale'}
                    />
                    <label className="text-gray-700">For Sale</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="rent"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      onChange={handleChange}
                      checked={formData.type === 'rent'}
                    />
                    <label className="text-gray-700">For Rent</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="parking"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      onChange={handleChange}
                      checked={formData.parking}
                    />
                    <label className="text-gray-700">Parking</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="furnished"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      onChange={handleChange}
                      checked={formData.furnished}
                    />
                    <label className="text-gray-700">Furnished</label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="offer"
                      className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
                      onChange={handleChange}
                      checked={formData.offer}
                    />
                    <label className="text-gray-700">Special Offer</label>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Property Details
                </label>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600">Bedrooms</label>
                    <input
                      type="number"
                      id="bedrooms"
                      min="1"
                      max="10"
                      required
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      onChange={handleChange}
                      value={formData.bedrooms}
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600">Bathrooms</label>
                    <input
                      type="number"
                      id="bathrooms"
                      min="1"
                      max="10"
                      required
                      className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      onChange={handleChange}
                      value={formData.bathrooms}
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Pricing
                </label>
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm text-gray-600">Regular Price</label>
                    <div className="relative">
                      <input
                        type="number"
                        id="regularPrice"
                        min="50"
                        max="10000000"
                        required
                        className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        onChange={handleChange}
                        value={formData.regularPrice}
                      />
                      {formData.type === 'rent' && (
                        <span className="absolute right-3 top-2 text-gray-500">
                          $ / month
                        </span>
                      )}
                    </div>
                  </div>

                  {formData.offer && (
                    <div className="space-y-2">
                      <label className="text-sm text-gray-600">Discounted Price</label>
                      <div className="relative">
                        <input
                          type="number"
                          id="discountPrice"
                          min="0"
                          max="10000000"
                          required
                          className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          onChange={handleChange}
                          value={formData.discountPrice}
                        />
                        {formData.type === 'rent' && (
                          <span className="absolute right-3 top-2 text-gray-500">
                            $ / month
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Right Column - Images */}
            <div className="space-y-6">
              <div className="space-y-4">
                <label className="block text-sm font-medium text-gray-700">
                  Property Images
                  <span className="text-gray-500 ml-2 font-normal">
                    First image will be the cover (max 6)
                  </span>
                </label>

                <div className="flex gap-4">
                  <input
                    onChange={(e) => setFiles(e.target.files)}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    type="file"
                    id="images"
                    accept="image/*"
                    multiple
                  />
                  <button
                    type="button"
                    disabled={uploading}
                    onClick={handleImageSubmit}
                    className={`px-6 py-2 rounded-lg text-sm font-medium transition
                      ${uploading
                        ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                        : 'bg-blue-50 text-blue-600 hover:bg-blue-100'
                      }`}
                  >
                    {uploading ? 'Uploading...' : 'Upload'}
                  </button>
                </div>

                {imageUploadError && (
                  <p className="text-red-500 text-sm">{imageUploadError}</p>
                )}

                <div className="space-y-4">
                  {formData.imageUrls.map((url, index) => (
                    <div
                      key={url}
                      className="flex justify-between items-center p-4 bg-gray-50 rounded-lg"
                    >
                      <img
                        src={url}
                        alt={`listing ${index + 1}`}
                        className="w-24 h-24 object-cover rounded-md"
                      />
                      <button
                        type="button"
                        onClick={() => handleRemoveImage(index)}
                        className="px-4 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition"
                      >
                        Remove
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-6">
                <button
                  type="submit"
                  disabled={loading || uploading}
                  className={`w-full py-3 px-6 rounded-lg text-sm font-medium text-white transition
                    ${loading || uploading
                      ? 'bg-gray-400 cursor-not-allowed'
                      : 'bg-blue-600 hover:bg-blue-700'
                    }`}
                >
                  {loading ? (
                    <span className="flex items-center justify-center">
                      <svg className="animate-spin h-5 w-5 mr-3" viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                          fill="none"
                        />
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                        />
                      </svg>
                      Updating Listing...
                    </span>
                  ) : (
                    'Update Listing'
                  )}
                </button>

                {error && (
                  <div className="mt-4 p-4 bg-red-50 rounded-lg">
                    <p className="text-red-600 text-sm text-center">{error}</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

