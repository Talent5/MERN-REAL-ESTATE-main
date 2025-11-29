/* eslint-disable no-unused-vars */
import { useEffect, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Building,
  DollarSign,
  BedDouble,
  Bath,
  Filter,
  Search as SearchIcon,
  Star,
  Grid3X3,
  List,
  TrendingUp,
  X
} from 'lucide-react';
import { makeRequest } from '../config/api';
import { ListingItem } from '../components/ListingItem';
import InfiniteScroll from 'react-infinite-scroll-component';
import { ListingSkeleton } from '../components/ListingSkeleton';
import { motion, AnimatePresence } from 'framer-motion';

export const Search = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [sidebardata, setSidebardata] = useState({
    searchTerm: '',
    type: 'all',
    category: 'all',
    parking: false,
    furnished: false,
    offer: false,
    sort: 'created_at',
    order: 'desc',
    minPrice: '0',
    maxPrice: '10000000',
    bedrooms: 'any',
    bathrooms: 'any',
    nearestInstitution: '',
    billsIncluded: false,
  });

  const [loading, setLoading] = useState(false);
  const [listings, setListings] = useState([]);
  const [isFilterVisible, setIsFilterVisible] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

  useEffect(() => {
    const urlParams = new URLSearchParams(location.search);
    const searchTermFromUrl = urlParams.get('searchTerm');
    const typeFromUrl = urlParams.get('type');
    const parkingFromUrl = urlParams.get('parking');
    const furnishedFromUrl = urlParams.get('furnished');
    const offerFromUrl = urlParams.get('offer');
    const sortFromUrl = urlParams.get('sort');
    const orderFromUrl = urlParams.get('order');
    const minPriceFromUrl = urlParams.get('minPrice');
    const maxPriceFromUrl = urlParams.get('maxPrice');
    const bedroomsFromUrl = urlParams.get('bedrooms');
    const bathroomsFromUrl = urlParams.get('bathrooms');

    if (
      searchTermFromUrl ||
      typeFromUrl ||
      parkingFromUrl ||
      furnishedFromUrl ||
      offerFromUrl ||
      sortFromUrl ||
      orderFromUrl ||
      minPriceFromUrl ||
      maxPriceFromUrl ||
      bedroomsFromUrl ||
      bathroomsFromUrl
    ) {
      setSidebardata({
        searchTerm: searchTermFromUrl || '',
        type: typeFromUrl || 'all',
        parking: parkingFromUrl === 'true',
        furnished: furnishedFromUrl === 'true',
        offer: offerFromUrl === 'true',
        sort: sortFromUrl || 'created_at',
        order: orderFromUrl || 'desc',
        minPrice: minPriceFromUrl || '0',
        maxPrice: maxPriceFromUrl || '10000000',
        bedrooms: bedroomsFromUrl || 'any',
        bathrooms: bathroomsFromUrl || 'any'
      });
    }

    const fetchListings = async () => {
      try {
        setLoading(true);
        setHasMore(false);
        const searchQuery = urlParams.toString();
        const response = await makeRequest(`/api/listing/get?${searchQuery}&page=1&limit=9`);

        if (!response.ok) {
          throw new Error(response.message || 'Failed to fetch listings');
        }

        const data = response.data;

        if (data.length === 9) {
          setHasMore(true);
        }
        setListings(data);
        setPage(2); // Reset page number for infinite scroll
        setLoading(false);
      } catch (error) {
        console.error('Error fetching listings:', error);
        setLoading(false);
      }
    };

    fetchListings();
  }, [location.search]);

  const handleChange = (e) => {
    if (['all', 'rent', 'sale'].includes(e.target.id)) {
      setSidebardata({ ...sidebardata, type: e.target.id });
    }

    if (e.target.id === 'searchTerm') {
      setSidebardata({ ...sidebardata, searchTerm: e.target.value });
    }

    if (['parking', 'furnished', 'offer'].includes(e.target.id)) {
      setSidebardata({
        ...sidebardata,
        [e.target.id]: e.target.checked
      });
    }

    if (e.target.id === 'sort_order') {
      const [sort, order] = e.target.value.split('_');
      setSidebardata({ ...sidebardata, sort, order });
    }

    if (['minPrice', 'maxPrice', 'bedrooms', 'bathrooms'].includes(e.target.id)) {
      setSidebardata({ ...sidebardata, [e.target.id]: e.target.value });
    }

    if (e.target.id === 'category') {
      setSidebardata({ ...sidebardata, category: e.target.value });
    }

    if (e.target.id === 'nearestInstitution') {
      setSidebardata({ ...sidebardata, nearestInstitution: e.target.value });
    }

    if (e.target.id === 'billsIncluded') {
      setSidebardata({ ...sidebardata, billsIncluded: e.target.checked });
    }
  };

  // Auto-apply filter when values change
  const handlePropertyTypeChange = (type) => {
    const newSidebardata = { ...sidebardata, type };
    setSidebardata(newSidebardata);
    applyFiltersToUrl(newSidebardata);
  };

  const handleCheckboxChange = (field, checked) => {
    const newSidebardata = { ...sidebardata, [field]: checked };
    setSidebardata(newSidebardata);
    applyFiltersToUrl(newSidebardata);
  };

  const handleSelectChange = (field, value) => {
    const newSidebardata = { ...sidebardata, [field]: value };
    setSidebardata(newSidebardata);
    applyFiltersToUrl(newSidebardata);
  };

  const handleInputChange = (field, value) => {
    const newSidebardata = { ...sidebardata, [field]: value };
    setSidebardata(newSidebardata);
    // Don't auto-apply for text inputs, wait for user to finish typing
  };

  const handleSortChange = (sortOrder) => {
    const [sort, order] = sortOrder.split('_');
    const newSidebardata = { ...sidebardata, sort, order };
    setSidebardata(newSidebardata);
    applyFiltersToUrl(newSidebardata);
  };

  const applyFiltersToUrl = (data) => {
    const urlParams = new URLSearchParams();
    Object.entries(data).forEach(([key, value]) => {
      if (value !== '' && value !== 'all' && value !== 'any' && value !== false && value !== '0' && value !== '10000000') {
        urlParams.set(key, value);
      }
    });
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
  };

  const clearAllFilters = () => {
    const defaultFilters = {
      searchTerm: '',
      type: 'all',
      category: 'all',
      parking: false,
      furnished: false,
      offer: false,
      sort: 'created_at',
      order: 'desc',
      minPrice: '0',
      maxPrice: '10000000',
      bedrooms: 'any',
      bathrooms: 'any',
      nearestInstitution: '',
      billsIncluded: false,
    };

    setSidebardata(defaultFilters);
    navigate('/search');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const urlParams = new URLSearchParams();
    Object.entries(sidebardata).forEach(([key, value]) => {
      urlParams.set(key, value);
    });
    const searchQuery = urlParams.toString();
    navigate(`/search?${searchQuery}`);
  };

  const fetchMoreListings = async () => {
    try {
      const urlParams = new URLSearchParams(location.search);
      urlParams.set('page', page);
      urlParams.set('limit', '9');
      const searchQuery = urlParams.toString();
      const response = await makeRequest(`/api/listing/get?${searchQuery}`);

      if (!response.ok) {
        throw new Error(response.message || 'Failed to fetch more listings');
      }

      const data = response.data;

      if (data.length < 9) {
        setHasMore(false);
      }
      setListings([...listings, ...data]);
      setPage(page + 1);
    } catch (error) {
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-[#264653] text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center"
          >
            <h1 className="text-3xl sm:text-4xl font-bold mb-4">
              Find Your <span className="text-[#2A9D8F]">Perfect Property</span>
            </h1>
            <p className="text-gray-300 max-w-2xl mx-auto">
              Search through thousands of properties with our advanced filters
            </p>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Search Bar & Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-8"
        >
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            <div className="flex-1 relative">
              <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search by location, property type, or keywords..."
                className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent outline-none transition-all"
                value={sidebardata.searchTerm}
                onChange={(e) => handleInputChange('searchTerm', e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter') {
                    const newSidebardata = { ...sidebardata, searchTerm: e.target.value };
                    setSidebardata(newSidebardata);
                    applyFiltersToUrl(newSidebardata);
                  }
                }}
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setViewMode(viewMode === 'grid' ? 'list' : 'grid')}
                className="flex items-center gap-2 px-4 py-3 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-xl transition-colors text-sm font-medium text-gray-700"
              >
                {viewMode === 'grid' ? <List className="w-4 h-4" /> : <Grid3X3 className="w-4 h-4" />}
                <span className="hidden sm:inline">{viewMode === 'grid' ? 'List View' : 'Grid View'}</span>
              </button>

              <button
                onClick={() => setIsFilterVisible(!isFilterVisible)}
                className="lg:hidden flex items-center gap-2 px-4 py-3 bg-[#264653] text-white rounded-xl hover:bg-[#1e3842] transition-colors text-sm font-medium"
              >
                <Filter className="w-4 h-4" />
                Filters
              </button>
            </div>
          </div>
        </motion.div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <AnimatePresence>
            {isFilterVisible && (
              <>
                {/* Mobile Overlay */}
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="lg:hidden fixed inset-0 bg-black/50 z-40"
                  onClick={() => setIsFilterVisible(false)}
                />

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="w-full lg:w-80 shrink-0 lg:block fixed lg:static inset-y-0 left-0 z-50 bg-white lg:bg-transparent"
                >
                  <div className="h-full lg:h-auto overflow-y-auto bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                        <Filter className="w-5 h-5 text-[#2A9D8F]" />
                        Filters
                      </h3>
                      <div className="flex items-center gap-3">
                        <button
                          onClick={clearAllFilters}
                          className="text-sm text-gray-500 hover:text-[#E76F51] font-medium transition-colors"
                        >
                          Reset
                        </button>
                        <button
                          onClick={() => setIsFilterVisible(false)}
                          className="lg:hidden p-2 hover:bg-gray-100 rounded-lg"
                        >
                          <X className="w-5 h-5" />
                        </button>
                      </div>
                    </div>

                    <form onSubmit={handleSubmit} className="space-y-6">
                      {/* Property Type */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-3 block">Property Type</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { id: 'all', label: 'All' },
                            { id: 'rent', label: 'Rent' },
                            { id: 'sale', label: 'Sale' }
                          ].map((type) => (
                            <button
                              key={type.id}
                              type="button"
                              onClick={() => handlePropertyTypeChange(type.id)}
                              className={`p-2 rounded-lg text-sm font-medium transition-all border ${sidebardata.type === type.id
                                  ? 'bg-[#2A9D8F] border-[#2A9D8F] text-white'
                                  : 'bg-white border-gray-200 text-gray-600 hover:border-[#2A9D8F]'
                                }`}
                            >
                              {type.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Price Range */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-3 block">Price Range</label>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="number"
                              id="minPrice"
                              placeholder="Min"
                              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] outline-none"
                              value={sidebardata.minPrice}
                              onChange={handleChange}
                            />
                          </div>
                          <div className="relative">
                            <DollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                            <input
                              type="number"
                              id="maxPrice"
                              placeholder="Max"
                              className="w-full pl-9 pr-3 py-2 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] outline-none"
                              value={sidebardata.maxPrice}
                              onChange={handleChange}
                            />
                          </div>
                        </div>
                      </div>

                      {/* Beds & Baths */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-3 block">Beds</label>
                          <select
                            id="bedrooms"
                            value={sidebardata.bedrooms}
                            onChange={(e) => handleSelectChange('bedrooms', e.target.value)}
                            className="w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] outline-none bg-white"
                          >
                            <option value="any">Any</option>
                            {[1, 2, 3, 4, 5].map((num) => (
                              <option key={num} value={num}>{num}+</option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-sm font-semibold text-gray-700 mb-3 block">Baths</label>
                          <select
                            id="bathrooms"
                            value={sidebardata.bathrooms}
                            onChange={(e) => handleSelectChange('bathrooms', e.target.value)}
                            className="w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] outline-none bg-white"
                          >
                            <option value="any">Any</option>
                            {[1, 2, 3, 4].map((num) => (
                              <option key={num} value={num}>{num}+</option>
                            ))}
                          </select>
                        </div>
                      </div>

                      {/* Amenities */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-3 block">Amenities</label>
                        <div className="space-y-3">
                          {[
                            { id: 'parking', label: 'Parking Available' },
                            { id: 'furnished', label: 'Furnished' },
                            { id: 'offer', label: 'Special Offer' }
                          ].map((amenity) => (
                            <label key={amenity.id} className="flex items-center cursor-pointer group">
                              <input
                                type="checkbox"
                                id={amenity.id}
                                checked={sidebardata[amenity.id]}
                                onChange={(e) => handleCheckboxChange(amenity.id, e.target.checked)}
                                className="w-4 h-4 text-[#2A9D8F] border-gray-300 rounded focus:ring-[#2A9D8F]"
                              />
                              <span className="ml-3 text-sm text-gray-600 group-hover:text-gray-900 transition-colors">{amenity.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>

                      {/* Sort */}
                      <div>
                        <label className="text-sm font-semibold text-gray-700 mb-3 block">Sort By</label>
                        <select
                          id="sort_order"
                          value={`${sidebardata.sort}_${sidebardata.order}`}
                          onChange={(e) => handleSortChange(e.target.value)}
                          className="w-full p-2.5 text-sm border border-gray-200 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] outline-none bg-white"
                        >
                          <option value="regularPrice_desc">Price: High to Low</option>
                          <option value="regularPrice_asc">Price: Low to High</option>
                          <option value="createdAt_desc">Newest First</option>
                          <option value="createdAt_asc">Oldest First</option>
                        </select>
                      </div>

                      <button
                        type="submit"
                        className="w-full py-3 px-4 bg-[#264653] hover:bg-[#1e3842] text-white font-semibold rounded-xl transition-colors shadow-lg shadow-[#264653]/20"
                      >
                        Apply Filters
                      </button>
                    </form>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

          {/* Results Area */}
          <div className="flex-1 min-w-0">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {loading ? 'Searching...' : `${listings.length} Properties Found`}
              </h2>
              <div className="text-sm text-gray-500">
                {sidebardata.type !== 'all' && <span className="capitalize">{sidebardata.type}</span>}
              </div>
            </div>

            <AnimatePresence mode="wait">
              {loading ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`grid ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-6`}
                >
                  {[...Array(6)].map((_, index) => (
                    <ListingSkeleton key={index} viewMode={viewMode} />
                  ))}
                </motion.div>
              ) : listings.length === 0 ? (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-20 bg-white rounded-2xl border border-gray-100"
                >
                  <div className="w-16 h-16 mx-auto mb-4 bg-gray-50 rounded-full flex items-center justify-center">
                    <SearchIcon className="w-8 h-8 text-gray-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">No properties found</h3>
                  <p className="text-gray-500 mb-6">Try adjusting your filters or search terms</p>
                  <button
                    onClick={clearAllFilters}
                    className="px-6 py-2 bg-[#2A9D8F] text-white rounded-lg hover:bg-[#21867a] transition-colors"
                  >
                    Clear All Filters
                  </button>
                </motion.div>
              ) : (
                <InfiniteScroll
                  dataLength={listings.length}
                  next={fetchMoreListings}
                  hasMore={hasMore}
                  loader={
                    <div className="py-8 text-center">
                      <div className="inline-block w-8 h-8 border-4 border-[#2A9D8F]/20 border-t-[#2A9D8F] rounded-full animate-spin"></div>
                    </div>
                  }
                  className="!overflow-visible"
                >
                  <motion.div
                    layout
                    className={`grid ${viewMode === 'grid' ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-1'} gap-6`}
                  >
                    {listings.map((listing, index) => (
                      <motion.div
                        key={listing._id}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.05 }}
                        layout
                      >
                        <ListingItem listing={listing} viewMode={viewMode} />
                      </motion.div>
                    ))}
                  </motion.div>
                </InfiniteScroll>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
};