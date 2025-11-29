import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { makeRequest } from '../config/api';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FileText, 
  Eye, 
  Check, 
  X, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  Calendar, 
  MapPin,
  Building,
  DollarSign,
  Filter,
  Search,
  Star,
  Download,
  MessageSquare,
  TrendingUp,
  AlertCircle,
  CheckCircle2,
  XCircle
} from 'lucide-react';
import { Link } from 'react-router-dom';
import LoadingOverlay from '../components/LoadingOverlay';

export const Applications = () => {
  const { currentUser } = useSelector((state) => state.user);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [statistics, setStatistics] = useState(null);
  const [processing, setProcessing] = useState(null);

  useEffect(() => {
    if (currentUser?.role === 'landlord') {
      fetchApplications();
      fetchStatistics();
    }
  }, [currentUser, filterStatus]);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const statusQuery = filterStatus !== 'all' ? `&status=${filterStatus}` : '';
      const response = await makeRequest(
        `/api/applications/landlord?limit=50${statusQuery}`
      );
      const data = await response.json();
      
      if (data.success) {
        setApplications(data.data.applications);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch applications');
      console.error('Error fetching applications:', err);
    } finally {
      setLoading(false);
    }
  };

  const fetchStatistics = async () => {
    try {
      const response = await makeRequest('/api/applications/statistics');
      const data = await response.json();
      
      if (data.success) {
        setStatistics(data.data);
      }
    } catch (err) {
      console.error('Error fetching statistics:', err);
    }
  };

  const updateApplicationStatus = async (applicationId, status, notes = '') => {
    try {
      setProcessing(applicationId);
      const response = await makeRequest(`/api/applications/status/${applicationId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, landlordNotes: notes })
      });
      const data = await response.json();
      
      if (data.success) {
        setApplications(applications.map(app => 
          app._id === applicationId ? data.data : app
        ));
        setShowModal(false);
        setSelectedApplication(null);
        fetchStatistics(); // Refresh stats
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to update application status');
      console.error('Error updating application:', err);
    } finally {
      setProcessing(null);
    }
  };

  const viewApplicationDetails = async (applicationId) => {
    try {
      const response = await makeRequest(`/api/applications/details/${applicationId}`);
      const data = await response.json();
      
      if (data.success) {
        setSelectedApplication(data.data);
        setShowModal(true);
      } else {
        setError(data.message);
      }
    } catch (err) {
      setError('Failed to fetch application details');
      console.error('Error fetching application details:', err);
    }
  };

  const filteredApplications = applications.filter(app => {
    const matchesSearch = searchTerm === '' || 
      app.applicant.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.listing.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.listing.address.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'pending': return <Clock className="w-5 h-5 text-yellow-500" />;
      case 'approved': return <CheckCircle2 className="w-5 h-5 text-green-500" />;
      case 'rejected': return <XCircle className="w-5 h-5 text-red-500" />;
      default: return <AlertCircle className="w-5 h-5 text-gray-500" />;
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      cancelled: 'bg-gray-100 text-gray-800',
      withdrawn: 'bg-gray-100 text-gray-800'
    };
    
    return `px-2 py-1 rounded-full text-xs font-medium ${styles[status] || 'bg-gray-100 text-gray-800'}`;
  };

  if (currentUser?.role !== 'landlord') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Building className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Landlord Access Required</h2>
          <p className="text-gray-600 mb-6">This section is only available for landlords.</p>
          <Link 
            to="/" 
            className="bg-[#2A9D8F] text-white px-6 py-3 rounded-lg hover:bg-[#264653] transition-colors"
          >
            Go Home
          </Link>
        </div>
      </div>
    );
  }

  if (loading) return <LoadingOverlay />;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
                <FileText className="w-8 h-8 text-[#2A9D8F]" />
                Property Applications
              </h1>
              <p className="text-gray-600 mt-2">
                Manage tenant applications for your properties
              </p>
            </div>
          </div>
        </motion.div>

        {/* Statistics */}
        {statistics && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
          >
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Applications</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statistics.statistics?.totalApplications || 0}
                  </p>
                </div>
                <FileText className="w-8 h-8 text-[#2A9D8F]" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Review</p>
                  <p className="text-2xl font-bold text-yellow-600">
                    {statistics.statistics?.pendingApplications || 0}
                  </p>
                </div>
                <Clock className="w-8 h-8 text-yellow-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Approved</p>
                  <p className="text-2xl font-bold text-green-600">
                    {statistics.statistics?.approvedApplications || 0}
                  </p>
                </div>
                <CheckCircle2 className="w-8 h-8 text-green-500" />
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Views</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {statistics.statistics?.totalViews || 0}
                  </p>
                </div>
                <TrendingUp className="w-8 h-8 text-blue-500" />
              </div>
            </div>
          </motion.div>
        )}

        {/* Filters and Search */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl shadow-lg p-6 mb-8"
        >
          <div className="flex flex-col sm:flex-row gap-4 items-center">
            <div className="flex items-center gap-2 flex-1">
              <Search className="w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search by applicant or property..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
              />
            </div>

            <div className="flex items-center gap-2">
              <Filter className="w-5 h-5 text-gray-400" />
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
              >
                <option value="all">All Applications</option>
                <option value="pending">Pending</option>
                <option value="approved">Approved</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>
        </motion.div>

        {/* Error Message */}
        {error && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6"
          >
            <p className="text-red-600">{error}</p>
          </motion.div>
        )}

        {/* Applications List */}
        {filteredApplications.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {applications.length === 0 ? 'No applications yet' : 'No matching applications'}
            </h3>
            <p className="text-gray-600 mb-6">
              {applications.length === 0 
                ? 'Applications will appear here when tenants apply for your properties.'
                : 'Try adjusting your search or filter criteria.'
              }
            </p>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="space-y-4"
          >
            <AnimatePresence>
              {filteredApplications.map((application, index) => (
                <motion.div
                  key={application._id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ delay: index * 0.05 }}
                  className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-shadow"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-4">
                        <img
                          src={application.applicant.avatar}
                          alt={application.applicant.username}
                          className="w-12 h-12 rounded-full object-cover"
                        />
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {application.applicant.username}
                            </h3>
                            <span className={getStatusBadge(application.status)}>
                              {application.status}
                            </span>
                            {getStatusIcon(application.status)}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-2">
                              <Building className="w-4 h-4" />
                              <span>{application.listing.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <MapPin className="w-4 h-4" />
                              <span>{application.listing.address}</span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Calendar className="w-4 h-4" />
                              <span>
                                Move-in: {new Date(application.applicationData.moveInDate).toLocaleDateString()}
                              </span>
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span>
                                Applied: {new Date(application.createdAt).toLocaleDateString()}
                              </span>
                            </div>
                          </div>

                          {application.applicationData.message && (
                            <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                              <p className="text-sm text-gray-700 italic">
                                &ldquo;{application.applicationData.message}&rdquo;
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 ml-4">
                      <button
                        onClick={() => viewApplicationDetails(application._id)}
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        View Details
                      </button>
                      
                      {application.status === 'pending' && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => updateApplicationStatus(application._id, 'approved')}
                            disabled={processing === application._id}
                            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                          >
                            <Check className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => updateApplicationStatus(application._id, 'rejected')}
                            disabled={processing === application._id}
                            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                          >
                            <X className="w-4 h-4" />
                            Reject
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Application Details Modal */}
        <AnimatePresence>
          {showModal && selectedApplication && (
            <ApplicationDetailsModal
              application={selectedApplication}
              onClose={() => {
                setShowModal(false);
                setSelectedApplication(null);
              }}
              onUpdateStatus={updateApplicationStatus}
              processing={processing}
            />
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

// Application Details Modal Component
const ApplicationDetailsModal = ({ application, onClose, onUpdateStatus, processing }) => {
  const [notes, setNotes] = useState('');

  const handleAction = (status) => {
    onUpdateStatus(application._id, status, notes);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-white rounded-xl shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold text-gray-900">Application Details</h3>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Applicant Information */}
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Applicant Information</h4>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={application.applicant.avatar}
                      alt={application.applicant.username}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <div>
                      <h5 className="font-semibold text-gray-900">{application.applicant.username}</h5>
                      <p className="text-gray-600">{application.applicant.email}</p>
                    </div>
                  </div>
                  
                  {application.applicant.phoneNumber && (
                    <div className="flex items-center gap-2 text-gray-600">
                      <Phone className="w-4 h-4" />
                      <span>{application.applicant.phoneNumber}</span>
                    </div>
                  )}

                  <div className="flex items-center gap-2 text-gray-600">
                    <Mail className="w-4 h-4" />
                    <span>{application.applicant.email}</span>
                  </div>
                </div>
              </div>

              {/* Employment Information */}
              {application.applicationData.employmentInfo && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Employment Information</h4>
                  <div className="space-y-2 text-sm">
                    {application.applicationData.employmentInfo.employer && (
                      <p><span className="font-medium">Employer:</span> {application.applicationData.employmentInfo.employer}</p>
                    )}
                    {application.applicationData.employmentInfo.position && (
                      <p><span className="font-medium">Position:</span> {application.applicationData.employmentInfo.position}</p>
                    )}
                    {application.applicationData.employmentInfo.salary && (
                      <p><span className="font-medium">Salary:</span> ${application.applicationData.employmentInfo.salary.toLocaleString()}</p>
                    )}
                    {application.applicationData.employmentInfo.employmentType && (
                      <p><span className="font-medium">Type:</span> {application.applicationData.employmentInfo.employmentType}</p>
                    )}
                  </div>
                </div>
              )}

              {/* References */}
              {application.applicationData.references && application.applicationData.references.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">References</h4>
                  <div className="space-y-3">
                    {application.applicationData.references.map((ref, index) => (
                      <div key={index} className="p-3 bg-gray-50 rounded-lg">
                        <p className="font-medium">{ref.name}</p>
                        <p className="text-sm text-gray-600">{ref.relationship}</p>
                        {ref.phone && <p className="text-sm text-gray-600">Phone: {ref.phone}</p>}
                        {ref.email && <p className="text-sm text-gray-600">Email: {ref.email}</p>}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Property & Application Details */}
            <div className="space-y-6">
              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Property Details</h4>
                <div className="space-y-3">
                  <img
                    src={application.listing.imageUrls?.[0]}
                    alt={application.listing.name}
                    className="w-full h-40 object-cover rounded-lg"
                  />
                  <h5 className="font-semibold text-gray-900">{application.listing.name}</h5>
                  <div className="flex items-center gap-2 text-gray-600">
                    <MapPin className="w-4 h-4" />
                    <span>{application.listing.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-gray-600">
                    <DollarSign className="w-4 h-4" />
                    <span>
                      ${application.listing.offer 
                        ? application.listing.discountPrice 
                        : application.listing.regularPrice
                      }/month
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Application Details</h4>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Move-in Date:</span> {new Date(application.applicationData.moveInDate).toLocaleDateString()}</p>
                  {application.applicationData.moveOutDate && (
                    <p><span className="font-medium">Move-out Date:</span> {new Date(application.applicationData.moveOutDate).toLocaleDateString()}</p>
                  )}
                  <p><span className="font-medium">Applied:</span> {new Date(application.createdAt).toLocaleDateString()}</p>
                  <p><span className="font-medium">Status:</span> 
                    <span className={`ml-2 px-2 py-1 rounded-full text-xs font-medium ${
                      application.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                      application.status === 'approved' ? 'bg-green-100 text-green-800' :
                      'bg-red-100 text-red-800'
                    }`}>
                      {application.status}
                    </span>
                  </p>
                </div>

                {application.applicationData.message && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="font-medium text-gray-900 mb-2">Message from Applicant:</p>
                    <p className="text-sm text-gray-700 italic">
                      &ldquo;{application.applicationData.message}&rdquo;
                    </p>
                  </div>
                )}
              </div>

              {/* Documents */}
              {application.applicationData.documents && application.applicationData.documents.length > 0 && (
                <div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">Documents</h4>
                  <div className="space-y-2">
                    {application.applicationData.documents.map((doc, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <FileText className="w-4 h-4 text-gray-500" />
                          <span className="text-sm font-medium">{doc.documentType}</span>
                        </div>
                        <button className="flex items-center gap-1 text-[#2A9D8F] hover:text-[#264653] text-sm">
                          <Download className="w-4 h-4" />
                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Section */}
          {application.status === 'pending' && (
            <div className="mt-8 pt-6 border-t border-gray-200">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Take Action</h4>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Notes (optional)
                  </label>
                  <textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add notes about your decision..."
                    rows={3}
                    maxLength={500}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent resize-none"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={() => handleAction('approved')}
                    disabled={processing === application._id}
                    className="flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
                  >
                    <Check className="w-5 h-5" />
                    Approve Application
                  </button>
                  <button
                    onClick={() => handleAction('rejected')}
                    disabled={processing === application._id}
                    className="flex items-center gap-2 px-6 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                  >
                    <X className="w-5 h-5" />
                    Reject Application
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};
