import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building, School, Calendar, Search as SearchIcon, DollarSign, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export const StudentAccommodationSearch = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useState({
    location: '',
    university: '',
    maxPrice: '',
    bedrooms: '',
    amenities: [],
    availableFrom: ''
  });

  const universities = ['UZ', 'MSU', 'NUST', 'HIT', 'CUT', 'OTHER'];
  const amenitiesList = ['wifi', 'borehole', 'solar-power', 'security', 'parking', 'laundry'];

  const handleSearch = (e) => {
    e.preventDefault();
    const queryParams = new URLSearchParams();
    
    if (searchParams.location) queryParams.append('location', searchParams.location);
    if (searchParams.university) queryParams.append('university', searchParams.university);
    if (searchParams.maxPrice) queryParams.append('maxPrice', searchParams.maxPrice);
    if (searchParams.bedrooms) queryParams.append('bedrooms', searchParams.bedrooms);
    if (searchParams.availableFrom) queryParams.append('availableFrom', searchParams.availableFrom);
    if (searchParams.amenities.length > 0) queryParams.append('amenities', searchParams.amenities.join(','));
    
    queryParams.append('propertyCategory', 'student');
    
    navigate(`/search?${queryParams.toString()}`);
  };

  const handleAmenityToggle = (amenity) => {
    setSearchParams(prev => ({
      ...prev,
      amenities: prev.amenities.includes(amenity)
        ? prev.amenities.filter(a => a !== amenity)
        : [...prev.amenities, amenity]
    }));
  };

  return (    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white p-6 rounded-2xl shadow-xl max-w-6xl mx-auto"
    >
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#264653] mb-2">Find Student Accommodation</h2>
        <p className="text-[#264653]/70">Search for student-friendly properties near your university</p>
      </div>

      <form onSubmit={handleSearch} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="relative">
            <MapPin className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#2A9D8F]/60 h-5 w-5" />
            <input
              type="text"
              placeholder="City/Location"
              value={searchParams.location}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#2A9D8F]/30 focus:ring-2 focus:ring-[#2A9D8F] focus:border-[#2A9D8F] hover:border-[#2A9D8F]/60 transition-all duration-300 outline-none text-[#264653] placeholder:text-[#264653]/60"
              onChange={(e) => setSearchParams({...searchParams, location: e.target.value})}
            />
          </div>
          
          <div className="relative">
            <School className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#2A9D8F]/60 h-5 w-5" />
            <select
              value={searchParams.university}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#2A9D8F]/30 focus:ring-2 focus:ring-[#2A9D8F] focus:border-[#2A9D8F] hover:border-[#2A9D8F]/60 transition-all duration-300 outline-none appearance-none bg-white text-[#264653]"
              onChange={(e) => setSearchParams({...searchParams, university: e.target.value})}
            >
              <option value="">Select University</option>
              {universities.map(uni => (
                <option key={uni} value={uni}>{uni}</option>
              ))}
            </select>
          </div>

          <div className="relative">
            <DollarSign className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#2A9D8F]/60 h-5 w-5" />
            <select
              value={searchParams.maxPrice}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#2A9D8F]/30 focus:ring-2 focus:ring-[#2A9D8F] focus:border-[#2A9D8F] hover:border-[#2A9D8F]/60 transition-all duration-300 outline-none appearance-none bg-white text-[#264653]"
              onChange={(e) => setSearchParams({...searchParams, maxPrice: e.target.value})}
            >
              <option value="">Max Budget</option>
              <option value="300">Up to $300</option>
              <option value="500">Up to $500</option>
              <option value="800">Up to $800</option>
              <option value="1000">Up to $1000</option>
            </select>
          </div>

          <div className="relative">
            <Building className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#2A9D8F]/60 h-5 w-5" />
            <select
              value={searchParams.bedrooms}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#2A9D8F]/30 focus:ring-2 focus:ring-[#2A9D8F] focus:border-[#2A9D8F] hover:border-[#2A9D8F]/60 transition-all duration-300 outline-none appearance-none bg-white text-[#264653]"
              onChange={(e) => setSearchParams({...searchParams, bedrooms: e.target.value})}
            >
              <option value="">Bedrooms</option>
              <option value="1">1 Bedroom</option>
              <option value="2">2 Bedrooms</option>
              <option value="3">3+ Bedrooms</option>
            </select>
          </div>
        </div>

        <div>
          <h3 className="text-lg font-semibold text-[#264653] mb-3">Essential Amenities</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {amenitiesList.map(amenity => (
              <motion.button
                key={amenity}
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleAmenityToggle(amenity)}
                className={`p-3 rounded-xl border-2 transition-all duration-200 text-sm font-medium ${
                  searchParams.amenities.includes(amenity)
                    ? 'border-[#2A9D8F] bg-[#2A9D8F] text-white'
                    : 'border-[#2A9D8F]/30 bg-white text-[#264653] hover:border-[#2A9D8F] hover:bg-[#2A9D8F]/10'
                }`}
              >
                <span className="capitalize">{amenity.replace('-', ' ')}</span>
              </motion.button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="relative">
            <Calendar className="absolute left-4 top-1/2 transform -translate-y-1/2 text-[#2A9D8F]/60 h-5 w-5" />
            <input
              type="date"
              placeholder="Available From"
              value={searchParams.availableFrom}
              className="w-full pl-12 pr-4 py-3 rounded-xl border-2 border-[#2A9D8F]/30 focus:ring-2 focus:ring-[#2A9D8F] focus:border-[#2A9D8F] hover:border-[#2A9D8F]/60 transition-all duration-300 outline-none text-[#264653]"
              onChange={(e) => setSearchParams({...searchParams, availableFrom: e.target.value})}
            />
          </div>
          
          <motion.button
            type="submit"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="w-full bg-gradient-to-r from-[#2A9D8F] to-[#264653] text-white py-3 px-6 rounded-xl hover:from-[#264653] hover:to-[#1B4B4C] transition-all duration-300 font-semibold flex items-center justify-center shadow-lg hover:shadow-xl"
          >
            <SearchIcon className="h-5 w-5 mr-2" />
            Search Student Housing
          </motion.button>
        </div>
      </form>
    </motion.div>
  );
};