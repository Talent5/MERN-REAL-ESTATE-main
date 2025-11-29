import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { OAuth } from "../components/OAuth";
import { motion } from 'framer-motion';
import { Mail, Lock, User, Loader2, AlertCircle, School, Home, Building } from 'lucide-react';

export const SignUp = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: 'tenant',
    university: '',
    businessName: '',
    businessLicense: ''
  });
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);

  const handleChange = (e) => {
    if (e.target.id === 'password') {
      // Calculate password strength (basic implementation)
      const password = e.target.value;
      let strength = 0;
      if (password.length >= 8) strength += 1;
      if (/[A-Z]/.test(password)) strength += 1;
      if (/[0-9]/.test(password)) strength += 1;
      if (/[^A-Za-z0-9]/.test(password)) strength += 1;
      setPasswordStrength(strength);
    }

    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    // Validation
    if (formData.password !== formData.confirmPassword) {
      setError("Passwords don't match");
      return;
    }

    if (!acceptTerms) {
      setError("You must accept the terms and conditions");
      return;
    }

    if (formData.role === 'student' && !formData.university.trim()) {
      setError("Please enter your university/college name");
      return;
    }

    if (formData.role === 'landlord') {
      if (!formData.businessName.trim()) {
        setError("Business name is required for landlord accounts");
        return;
      }
      if (!formData.businessLicense.trim()) {
        setError("Business license is required for landlord accounts");
        return;
      }
    }

    try {
      setLoading(true);
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: formData.username,
          email: formData.email,
          password: formData.password,
          role: formData.role,
          university: formData.university,
          businessName: formData.businessName,
          businessLicense: formData.businessLicense
        }),
      });
      if (!res.ok) {
        setLoading(false);
        setError(res.message || 'Sign up failed');
        return;
      }
      setLoading(false);
      setError(null);
      navigate('/login');
    } catch (err) {
      setLoading(false);
      setError(err.message);
    }
  };

  // Get role icon based on selected role
  const getRoleIcon = (role) => {
    switch (role) {
      case 'tenant':
        return <Home className="h-5 w-5" />;
      case 'landlord':
        return <Building className="h-5 w-5" />;
      case 'student':
        return <School className="h-5 w-5" />;
      default:
        return <User className="h-5 w-5" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="grid md:grid-cols-2 min-h-screen">
        {/* Left Column - Image */}
        <div className="hidden md:block relative">
          <div className="absolute inset-0 bg-gradient-to-r from-[#264653] to-[#2A9D8F] opacity-90"></div>
          <img
            src="https://images.unsplash.com/photo-1582407947304-fd86f028f716?ixlib=rb-1.2.1&auto=format&fit=crop&w=1950&q=80"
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
                <h2 className="text-3xl font-bold mb-4">Join Our Community</h2>
                <p className="mb-8">
                  Create an account to unlock premium features, save your favorite properties,
                  and get personalized recommendations based on your preferences.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center p-4 bg-white/20 backdrop-blur-sm rounded-lg">
                    <div className="bg-white/30 rounded-full p-2 mr-4">
                      <Home className="h-6 w-6" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold">Find Your Dream Home</h3>
                      <p className="text-sm opacity-90">Browse thousands of properties</p>
                    </div>
                  </div>
                  <div className="flex items-center p-4 bg-white/20 backdrop-blur-sm rounded-lg">
                    <div className="bg-white/30 rounded-full p-2 mr-4">
                      <Building className="h-6 w-6" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold">List Your Property</h3>
                      <p className="text-sm opacity-90">Reach thousands of potential buyers</p>
                    </div>
                  </div>
                  <div className="flex items-center p-4 bg-white/20 backdrop-blur-sm rounded-lg">
                    <div className="bg-white/30 rounded-full p-2 mr-4">
                      <School className="h-6 w-6" />
                    </div>
                    <div className="text-left">
                      <h3 className="font-semibold">Student Housing</h3>
                      <p className="text-sm opacity-90">Find accommodation near your campus</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          </div>
        </div>

        {/* Right Column - Form */}
        <div className="flex items-center justify-center p-8">
          <div className="w-full max-w-md">
            <div className="text-center mb-8">
              <Link to="/" className="inline-flex items-center mb-6 text-2xl font-bold">
                <div className="flex items-center">
                  <span className="text-[#EB5B38] mr-1">Home</span>
                  <span className="text-[#264653]">Estate</span>
                </div>
              </Link>
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Create an Account</h1>
              <p className="text-gray-600">Join our community and start your journey</p>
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

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                    Username
                  </label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="text"
                      id="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                      placeholder="YourUsername"
                      required
                    />
                  </div>
                </div>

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
                  <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                    Password
                  </label>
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
                      minLength={8}
                    />
                  </div>
                  {/* Password strength meter */}
                  {formData.password && (
                    <div className="mt-2">
                      <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className={`h-full ${passwordStrength === 0 ? 'bg-red-500' :
                            passwordStrength === 1 ? 'bg-red-500' :
                              passwordStrength === 2 ? 'bg-yellow-500' :
                                passwordStrength === 3 ? 'bg-green-400' :
                                  'bg-green-500'
                            }`}
                          style={{ width: `${passwordStrength * 25}%` }}
                        />
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        {passwordStrength === 0 ? 'Very weak' :
                          passwordStrength === 1 ? 'Weak' :
                            passwordStrength === 2 ? 'Medium' :
                              passwordStrength === 3 ? 'Strong' :
                                'Very strong'} password
                      </p>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-1">
                    Confirm Password
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="password"
                      id="confirmPassword"
                      value={formData.confirmPassword}
                      onChange={handleChange}
                      className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                      placeholder="••••••••"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-1">
                    I am a...
                  </label>
                  <div className="relative">
                    <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                      {getRoleIcon(formData.role)}
                    </div>
                    <select
                      id="role"
                      value={formData.role}
                      onChange={handleChange}
                      className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent appearance-none bg-no-repeat bg-right"
                      style={{ backgroundImage: "url(\"data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e\")", backgroundSize: "1.5em 1.5em", paddingRight: "2.5rem" }}
                      required
                    >
                      <option value="tenant">Looking for Accommodation</option>
                      <option value="landlord">Landlord</option>
                      <option value="student">Student</option>
                    </select>
                  </div>
                </div>

                {formData.role === 'student' && (
                  <div>
                    <label htmlFor="university" className="block text-sm font-medium text-gray-700 mb-1">
                      University/College Name
                    </label>
                    <div className="relative">
                      <School className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                      <input
                        type="text"
                        id="university"
                        value={formData.university}
                        onChange={handleChange}
                        className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                        placeholder="Enter your institution"
                        required={formData.role === 'student'}
                      />
                    </div>
                  </div>
                )}

                {formData.role === 'landlord' && (
                  <>
                    <div>
                      <label htmlFor="businessName" className="block text-sm font-medium text-gray-700 mb-1">
                        Business Name
                      </label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="text"
                          id="businessName"
                          value={formData.businessName}
                          onChange={handleChange}
                          className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                          placeholder="Your Real Estate Business"
                          required={formData.role === 'landlord'}
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="businessLicense" className="block text-sm font-medium text-gray-700 mb-1">
                        Business License Number
                      </label>
                      <div className="relative">
                        <Building className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                        <input
                          type="text"
                          id="businessLicense"
                          value={formData.businessLicense}
                          onChange={handleChange}
                          className="pl-10 w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                          placeholder="LICENSE-12345"
                          required={formData.role === 'landlord'}
                        />
                      </div>
                    </div>
                  </>
                )}

                <div className="flex items-start">
                  <input
                    id="terms"
                    name="terms"
                    type="checkbox"
                    checked={acceptTerms}
                    onChange={() => setAcceptTerms(!acceptTerms)}
                    className="h-4 w-4 text-[#2A9D8F] border-gray-300 rounded focus:ring-[#2A9D8F] mt-1"
                  />
                  <label htmlFor="terms" className="ml-2 block text-sm text-gray-700">
                    I agree to the{" "}
                    <a href="#" className="text-[#2A9D8F] hover:text-[#264653]">
                      Terms and Conditions
                    </a>{" "}
                    and{" "}
                    <a href="#" className="text-[#2A9D8F] hover:text-[#264653]">
                      Privacy Policy
                    </a>
                  </label>
                </div>

                <button
                  disabled={loading}
                  type="submit"
                  className="w-full bg-[#2A9D8F] text-white py-3 rounded-lg hover:bg-[#264653] transition-colors flex items-center justify-center font-medium disabled:opacity-70 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    'Create Account'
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
                  Already have an account?{' '}
                  <Link to="/signin" className="text-[#2A9D8F] hover:text-[#264653] font-medium">
                    Sign In
                  </Link>
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

