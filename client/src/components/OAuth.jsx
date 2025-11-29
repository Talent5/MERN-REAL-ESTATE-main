import { useState } from 'react';
import { GoogleAuthProvider, getAuth, signInWithPopup } from 'firebase/auth';
import { app } from '../config/firebase';
import { useDispatch } from 'react-redux';
import { signInSuccess } from '../redux/user/userSlice';
import { useNavigate, useLocation } from 'react-router-dom';
import { post, fetchCsrfToken } from '../config/api';

export const OAuth = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(false);
    const [showRoleModal, setShowRoleModal] = useState(false);
    const [selectedRole, setSelectedRole] = useState('tenant');
    const [university, setUniversity] = useState('');
    const [googleData, setGoogleData] = useState(null);
    const [error, setError] = useState(null);

    const handleGoogleClick = async () => {
        try {
            setLoading(true);
            setError(null);
            
            const provider = new GoogleAuthProvider();
            const auth = getAuth(app);
            const result = await signInWithPopup(auth, provider);
            
            // Store Google data and show role selection modal
            setGoogleData({
                name: result.user.displayName,
                email: result.user.email,
                photo: result.user.photoURL,
            });
            setShowRoleModal(true);
        } catch (error) {
            console.error("Google authentication error:", error);
            setError("Failed to authenticate with Google. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const handleRoleSubmit = async () => {
        try {
            setLoading(true);
            setError(null);
            
            // Validate university if student role is selected
            if (selectedRole === 'student' && !university) {
                setError('Please enter your university');
                setLoading(false);
                return;
            }

            // Ensure we have a CSRF token
            await fetchCsrfToken();
            
            // Log data being sent to API for debugging
            console.log('Sending Google auth data:', {
                ...googleData,
                role: selectedRole,
                university: selectedRole === 'student' ? university : undefined,
            });
            
            // Make API request with our enhanced API utility
            const response = await post('/api/auth/google', {
                ...googleData,
                role: selectedRole,
                university: selectedRole === 'student' ? university : undefined,
            });

            console.log('Google auth response:', response);

            if (!response.ok) {
                throw new Error(response.data?.message || 'Google authentication failed');
            }

            // Close modal
            setShowRoleModal(false);
            
            // Update Redux state with user data
            dispatch(signInSuccess(response.data.user));
            
            // Navigate to the previous page or home
            const from = location.state?.from?.pathname || '/';
            navigate(from, { replace: true });
        } catch (error) {
            console.error("Google login error details:", {
                message: error.message,
                stack: error.stack
            });
            setError(error.message || "Failed to complete authentication. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    const closeModal = () => {
        setShowRoleModal(false);
        setError(null);
    };

    return (
        <>
            <button 
                onClick={handleGoogleClick} 
                type="button"
                disabled={loading}
                className="flex items-center justify-center w-full py-2 px-4 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors"
            >
                <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="Google logo" className="w-5 h-5 mr-2" />
                {loading ? 'Connecting...' : 'Continue with Google'}
            </button>

            {/* Role Selection Modal */}
            {showRoleModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm transition-all">
                    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg w-full max-w-md shadow-xl" onClick={e => e.stopPropagation()}>
                        <div className="flex justify-between items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">Select Your Role</h2>
                            <button 
                                onClick={closeModal}
                                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                            Please select how you'll be using Epic Real Estate
                        </p>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    I am a:
                                </label>
                                <select
                                    value={selectedRole}
                                    onChange={(e) => setSelectedRole(e.target.value)}
                                    className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                                >
                                    <option value="tenant">Tenant - Looking for Accommodation</option>
                                    <option value="landlord">Landlord - Renting Properties</option>
                                    <option value="student">Student - Looking for Student Housing</option>
                                </select>
                            </div>

                            {selectedRole === 'student' && (
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        University/Institution:
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Enter your university"
                                        value={university}
                                        onChange={(e) => setUniversity(e.target.value)}
                                        className="w-full px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-700 dark:text-white focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                                    />
                                </div>
                            )}

                            {error && (
                                <div className="p-3 bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 rounded-lg text-sm">
                                    {error}
                                </div>
                            )}

                            <button
                                onClick={handleRoleSubmit}
                                disabled={loading}
                                className="w-full bg-[#2A9D8F] text-white py-2 rounded-lg hover:bg-[#264653] transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed"
                            >
                                {loading ? 'Processing...' : 'Continue'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};