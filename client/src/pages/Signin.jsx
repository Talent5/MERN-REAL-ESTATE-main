/* eslint-disable react/no-unescaped-entities */
import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
    signIn,
    clearError,
    selectUserError,
    selectUserLoading,
    selectIsAuthenticated
} from '../redux/user/userSlice';
import { OAuth } from "../components/OAuth.jsx";
import { motion } from 'framer-motion';
import { Mail, Lock, Loader2, AlertCircle, Home } from 'lucide-react';

export const Signin = () => {
    const [formData, setFormData] = useState({
        email: '',
        password: ''
    });
    const [rememberMe, setRememberMe] = useState(false);
    const loading = useSelector(selectUserLoading);
    const error = useSelector(selectUserError);
    const isAuthenticated = useSelector(selectIsAuthenticated);
    const navigate = useNavigate();
    const location = useLocation();
    const dispatch = useDispatch();
    
    // Redirect if already authenticated
    useEffect(() => {
        if (isAuthenticated) {
            // Redirect to the page they were trying to access, or home
            const from = location.state?.from?.pathname || '/';
            navigate(from, { replace: true });
        }
    }, [isAuthenticated, navigate, location.state]);
    
    // Clear errors when component unmounts
    useEffect(() => {
        return () => {
            dispatch(clearError());
        };
    }, [dispatch]);

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value,
        });
    };
    
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        try {
            // Dispatch the async thunk action
            await dispatch(signIn({...formData, rememberMe})).unwrap();
            // If successful, the useEffect will handle redirection
        } catch (error) {
            // Error is already handled in the Redux state
            console.error('Sign in failed:', error);
        }
    };
    
    return (
        <div className="min-h-screen bg-gray-50">
            <div className="grid md:grid-cols-2 h-screen">
                {/* Left Column - Form */}
                <div className="flex items-center justify-center p-8">
                    <div className="w-full max-w-md">
                        <div className="text-center mb-10">
                            <Link to="/" className="inline-flex items-center mb-8 text-2xl font-bold">
                                <div className="flex items-center">
                                    <span className="text-[#EB5B38] mr-1">Home</span>
                                    <span className="text-[#264653]">Estate</span>
                                </div>
                            </Link>
                            <h1 className="text-3xl font-bold text-gray-900 mb-2">Welcome Back!</h1>
                            <p className="text-gray-600">Sign in to access your account</p>
                        </div>

                        <motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.2 }}
                        >
                            {error && (
                                <motion.div 
                                    initial={{ opacity: 0, y: -10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg text-sm flex items-start"
                                >
                                    <AlertCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />
                                    <span>{error}</span>
                                </motion.div>
                            )}

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-1">
                                        Email
                                    </label>
                                    <div className="relative">
                                        <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                                        <input
                                            type="email"
                                            id="email"
                                            value={formData.email}
                                            onChange={handleChange}
                                            className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                                            placeholder="name@example.com"
                                            required
                                        />
                                    </div>
                                </div>

                                <div>
                                    <div className="flex items-center justify-between mb-1">
                                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                            Password
                                        </label>
                                        <a href="#" className="text-sm text-[#2A9D8F] hover:text-[#264653]">
                                            Forgot password?
                                        </a>
                                    </div>
                                    <div className="relative">
                                        <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                                        <input
                                            type="password"
                                            id="password"
                                            value={formData.password}
                                            onChange={handleChange}
                                            className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                                            placeholder="••••••••"
                                            required
                                        />
                                    </div>
                                </div>

                                <div className="flex items-center">
                                    <input
                                        id="remember-me"
                                        name="remember-me"
                                        type="checkbox"
                                        checked={rememberMe}
                                        onChange={() => setRememberMe(!rememberMe)}
                                        className="h-4 w-4 text-[#2A9D8F] border-gray-300 rounded focus:ring-[#2A9D8F]"
                                    />
                                    <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                                        Remember me
                                    </label>
                                </div>

                                <button
                                    disabled={loading}
                                    type="submit"
                                    className="w-full bg-[#2A9D8F] text-white py-3 rounded-lg hover:bg-[#264653] transition-colors flex items-center justify-center disabled:opacity-70 disabled:cursor-not-allowed font-medium"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                                            Signing in...
                                        </>
                                    ) : (
                                        'Sign In'
                                    )}
                                </button>

                                <div className="relative">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-gray-300"></div>
                                    </div>
                                    <div className="relative flex justify-center text-sm">
                                        <span className="px-2 bg-white text-gray-500">Or continue with</span>
                                    </div>
                                </div>

                                <OAuth />
                            </form>

                            <div className="mt-6 text-center text-sm">
                                <p className="text-gray-600">
                                    Don't have an account?{' '}
                                    <Link to="/signup" className="text-[#2A9D8F] hover:text-[#264653] font-medium">
                                        Sign Up
                                    </Link>
                                </p>
                            </div>
                        </motion.div>
                    </div>
                </div>

                {/* Right Column - Image */}
                <div className="hidden md:block relative">
                    <div className="absolute inset-0 bg-gradient-to-r from-[#264653] to-[#2A9D8F] opacity-90"></div>
                    <img 
                        src="https://images.unsplash.com/photo-1560185893-a55cbc8c57e8?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80" 
                        alt="Real estate" 
                        className="h-full w-full object-cover"
                    />
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white p-12">
                        <div className="max-w-md text-center">
                            <motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ delay: 0.4 }}
                            >
                                <Home className="w-16 h-16 mx-auto mb-6" />
                                <h2 className="text-3xl font-bold mb-4">Find Your Dream Home</h2>
                                <p className="mb-8">
                                    Sign in to access your saved properties, receive personalized recommendations, and manage your real estate journey.
                                </p>
                                <div className="flex flex-wrap justify-center gap-4">
                                    <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg">
                                        <p className="text-2xl font-bold">500+</p>
                                        <p className="text-sm">Properties Listed</p>
                                    </div>
                                    <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg">
                                        <p className="text-2xl font-bold">200+</p>
                                        <p className="text-sm">Happy Clients</p>
                                    </div>
                                    <div className="bg-white/20 backdrop-blur-sm p-4 rounded-lg">
                                        <p className="text-2xl font-bold">10+</p>
                                        <p className="text-sm">Years Experience</p>
                                    </div>
                                </div>
                            </motion.div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};