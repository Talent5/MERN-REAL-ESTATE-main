import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { makeRequest } from '../config/api';
import {
  FileText, Clock, CheckCircle, XCircle, AlertCircle,
  Home, MapPin, DollarSign, Calendar, User, Phone,
  Mail, Eye, Trash2, Filter, Search, Download
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MyApplications() {
  const { currentUser } = useSelector((state) => state.user);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const response = await makeRequest('/api/application/my-applications');
      setApplications(response.applications || []);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending':
        return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'approved':
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-red-500" />;
      case 'reviewing':
        return <AlertCircle className="w-5 h-5 text-blue-500" />;
      default:
        return <FileText className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'approved':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'reviewing':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredApplications = applications.filter((app) => {
    const matchesFilter = filter === 'all' || app.status === filter;
    const matchesSearch = 
      app.listing?.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.listing?.address?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleDeleteApplication = async (applicationId) => {
    if (!window.confirm('Are you sure you want to withdraw this application?')) return;

    try {
      await makeRequest(`/api/application/${applicationId}`, { method: 'DELETE' });
      setApplications(applications.filter((app) => app._id !== applicationId));
    } catch (error) {
      console.error('Error deleting application:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="animate-pulse space-y-8">
            <div className="h-12 bg-gray-200 rounded-xl w-1/3"></div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="h-80 bg-gray-200 rounded-2xl"></div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-[#264653] via-[#2A9D8F] to-[#E76F51] bg-clip-text text-transparent mb-2">
                My Applications
              </h1>
              <p className="text-gray-600 flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Track and manage your rental applications
              </p>
            </div>
            <div className="flex items-center gap-3">
              <span className="px-4 py-2 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white rounded-xl font-semibold shadow-lg">
                {filteredApplications.length} Application{filteredApplications.length !== 1 ? 's' : ''}
              </span>
            </div>
          </div>
        </motion.div>

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-8 bg-white rounded-2xl shadow-lg p-6 border border-gray-100"
        >
          <div className="flex flex-col lg:flex-row gap-4">
            {/* Search */}
            <div className="flex-1 relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by property name or address..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent transition-all"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex gap-2 flex-wrap">
              {[
                { label: 'All', value: 'all' },
                { label: 'Pending', value: 'pending' },
                { label: 'Reviewing', value: 'reviewing' },
                { label: 'Approved', value: 'approved' },
                { label: 'Rejected', value: 'rejected' },
              ].map((filterOption) => (
                <button
                  key={filterOption.value}
                  onClick={() => setFilter(filterOption.value)}
                  className={`px-4 py-2 rounded-xl font-semibold transition-all duration-300 ${
                    filter === filterOption.value
                      ? 'bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white shadow-lg'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  <Filter className="w-4 h-4 inline mr-1" />
                  {filterOption.label}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Applications Grid */}
        {filteredApplications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20"
          >
            <div className="bg-white rounded-2xl shadow-lg p-12 border border-gray-100">
              <FileText className="w-20 h-20 text-gray-300 mx-auto mb-4" />
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Applications Found</h3>
              <p className="text-gray-600 mb-6">
                {filter === 'all'
                  ? "You haven't submitted any applications yet."
                  : `No ${filter} applications found.`}
              </p>
              <Link
                to="/search"
                className="inline-flex items-center px-6 py-3 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white rounded-xl hover:from-[#264653] hover:to-[#2A9D8F] transition-all duration-300 font-semibold shadow-lg"
              >
                <Search className="w-5 h-5 mr-2" />
                Browse Properties
              </Link>
            </div>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredApplications.map((application, index) => (
              <motion.div
                key={application._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden border border-gray-100 hover:shadow-2xl transition-all duration-300 group"
              >
                {/* Property Image */}
                <Link to={`/listing/${application.listing?._id}`} className="block relative overflow-hidden">
                  <img
                    src={application.listing?.imageUrls?.[0] || '/placeholder.jpg'}
                    alt={application.listing?.name}
                    className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute top-3 right-3">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(application.status)} backdrop-blur-sm`}>
                      {application.status.charAt(0).toUpperCase() + application.status.slice(1)}
                    </span>
                  </div>
                </Link>

                {/* Content */}
                <div className="p-6">
                  {/* Property Info */}
                  <Link to={`/listing/${application.listing?._id}`}>
                    <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-[#2A9D8F] transition-colors line-clamp-1">
                      {application.listing?.name || 'Property Name'}
                    </h3>
                  </Link>
                  
                  <div className="space-y-2 mb-4">
                    <p className="text-gray-600 flex items-center gap-2 text-sm">
                      <MapPin className="w-4 h-4 text-[#2A9D8F]" />
                      <span className="line-clamp-1">{application.listing?.address}</span>
                    </p>
                    <p className="text-gray-600 flex items-center gap-2 text-sm">
                      <DollarSign className="w-4 h-4 text-[#2A9D8F]" />
                      <span className="font-semibold text-gray-900">
                        ${application.listing?.regularPrice?.toLocaleString()}/month
                      </span>
                    </p>
                    <p className="text-gray-600 flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-[#2A9D8F]" />
                      Applied: {new Date(application.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  {/* Status Section */}
                  <div className="border-t border-gray-100 pt-4 mb-4">
                    <div className="flex items-center gap-2 mb-2">
                      {getStatusIcon(application.status)}
                      <span className="font-semibold text-gray-900">Application Status</span>
                    </div>
                    {application.notes && (
                      <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-lg">
                        {application.notes}
                      </p>
                    )}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedApplication(application)}
                      className="flex-1 px-4 py-2 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white rounded-xl hover:from-[#264653] hover:to-[#2A9D8F] transition-all duration-300 font-semibold text-sm flex items-center justify-center gap-2"
                    >
                      <Eye className="w-4 h-4" />
                      View Details
                    </button>
                    {application.status === 'pending' && (
                      <button
                        onClick={() => handleDeleteApplication(application._id)}
                        className="px-4 py-2 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all duration-300 font-semibold text-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Application Details Modal */}
        <AnimatePresence>
          {selectedApplication && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
              onClick={() => setSelectedApplication(null)}
            >
              <motion.div
                initial={{ scale: 0.95, y: 20 }}
                animate={{ scale: 1, y: 0 }}
                exit={{ scale: 0.95, y: 20 }}
                className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="sticky top-0 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white p-6 rounded-t-2xl">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-bold">Application Details</h2>
                    <button
                      onClick={() => setSelectedApplication(null)}
                      className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                <div className="p-6 space-y-6">
                  {/* Property Info */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Property Information</h3>
                    <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                      <p className="flex items-center gap-2">
                        <Home className="w-5 h-5 text-[#2A9D8F]" />
                        <span className="font-semibold">{selectedApplication.listing?.name}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-[#2A9D8F]" />
                        <span>{selectedApplication.listing?.address}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <DollarSign className="w-5 h-5 text-[#2A9D8F]" />
                        <span className="font-bold text-lg">
                          ${selectedApplication.listing?.regularPrice?.toLocaleString()}/month
                        </span>
                      </p>
                    </div>
                  </div>

                  {/* Application Info */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Your Information</h3>
                    <div className="bg-gray-50 rounded-xl p-4 space-y-2">
                      <p className="flex items-center gap-2">
                        <User className="w-5 h-5 text-[#2A9D8F]" />
                        <span>{selectedApplication.fullName}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Mail className="w-5 h-5 text-[#2A9D8F]" />
                        <span>{selectedApplication.email}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Phone className="w-5 h-5 text-[#2A9D8F]" />
                        <span>{selectedApplication.phone}</span>
                      </p>
                      <p className="flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-[#2A9D8F]" />
                        <span>Move-in: {new Date(selectedApplication.moveInDate).toLocaleDateString()}</span>
                      </p>
                    </div>
                  </div>

                  {/* Status */}
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-3">Status</h3>
                    <div className={`rounded-xl p-4 border-2 ${getStatusColor(selectedApplication.status)}`}>
                      <div className="flex items-center gap-2">
                        {getStatusIcon(selectedApplication.status)}
                        <span className="font-bold text-lg capitalize">{selectedApplication.status}</span>
                      </div>
                      {selectedApplication.notes && (
                        <p className="mt-2 text-sm">{selectedApplication.notes}</p>
                      )}
                    </div>
                  </div>

                  {/* Message */}
                  {selectedApplication.message && (
                    <div>
                      <h3 className="text-lg font-bold text-gray-900 mb-3">Your Message</h3>
                      <div className="bg-gray-50 rounded-xl p-4">
                        <p className="text-gray-700">{selectedApplication.message}</p>
                      </div>
                    </div>
                  )}

                  {/* Actions */}
                  <div className="flex gap-3 pt-4 border-t border-gray-200">
                    <Link
                      to={`/listing/${selectedApplication.listing?._id}`}
                      className="flex-1 px-6 py-3 bg-gradient-to-r from-[#2A9D8F] to-[#21867a] text-white rounded-xl hover:from-[#264653] hover:to-[#2A9D8F] transition-all duration-300 font-semibold text-center"
                    >
                      View Property
                    </Link>
                    <button
                      onClick={() => setSelectedApplication(null)}
                      className="px-6 py-3 bg-gray-100 text-gray-700 rounded-xl hover:bg-gray-200 transition-all duration-300 font-semibold"
                    >
                      Close
                    </button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
