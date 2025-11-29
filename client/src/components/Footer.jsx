import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { 
  Building, 
  Mail, 
  Phone, 
  MapPin, 
  Facebook, 
  Twitter, 
  Instagram, 
  Linkedin,
  Youtube,
  Heart,
  ArrowUp,
  Home,
  Search,
  PlusCircle,
  Users,
  Shield,
  Award
} from 'lucide-react';
import { useState, useEffect } from 'react';

export const Footer = () => {
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 300);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const currentYear = new Date().getFullYear();

  const quickLinks = [
    { name: 'Home', href: '/', icon: Home },
    { name: 'Search Properties', href: '/search', icon: Search },
    { name: 'List Property', href: '/create-listing', icon: PlusCircle },
    { name: 'About Us', href: '/about', icon: Users },
    { name: 'Contact', href: '/contact', icon: Phone }
  ];

  const propertyTypes = [
    { name: 'Apartments', href: '/search?type=apartment' },
    { name: 'Houses', href: '/search?type=house' },
    { name: 'Student Housing', href: '/search?category=student' },
    { name: 'Commercial', href: '/search?type=commercial' },
    { name: 'Luxury Homes', href: '/search?category=luxury' }
  ];

  const services = [
    { name: 'Property Management', href: '/services/management' },
    { name: 'Real Estate Investment', href: '/services/investment' },
    { name: 'Property Valuation', href: '/services/valuation' },
    { name: 'Legal Assistance', href: '/services/legal' },
    { name: 'Mortgage Services', href: '/services/mortgage' }
  ];

  const socialLinks = [
    { icon: Facebook, href: '#', color: '#1877f2' },
    { icon: Twitter, href: '#', color: '#1da1f2' },
    { icon: Instagram, href: '#', color: '#e4405f' },
    { icon: Linkedin, href: '#', color: '#0077b5' },
    { icon: Youtube, href: '#', color: '#ff0000' }
  ];

  return (
    <footer className="bg-gradient-to-br from-[#264653] via-[#2A9D8F] to-[#287271] text-white relative overflow-hidden">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.1'%3E%3Ccircle cx='30' cy='30' r='4'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }} />
      </div>

      {/* Main Footer Content */}
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="space-y-6"
          >
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gradient-to-br from-[#F4A261] to-[#E76F51] rounded-xl flex items-center justify-center shadow-lg">
                <Building className="w-7 h-7 text-white" />
              </div>
              <div>
                <h3 className="text-2xl font-bold">EstateHub</h3>
                <p className="text-sm text-gray-300">Find Your Perfect Home</p>
              </div>
            </div>
            <p className="text-gray-300 leading-relaxed">
              Your trusted partner in real estate. We help you find, buy, sell, and rent properties 
              with expert guidance and cutting-edge technology.
            </p>
            <div className="flex space-x-4">
              {socialLinks.map((social, index) => (
                <motion.a
                  key={index}
                  href={social.href}
                  whileHover={{ scale: 1.1, backgroundColor: social.color }}
                  className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-all"
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >
            <h4 className="text-lg font-semibold mb-6 flex items-center">
              <ArrowUp className="w-5 h-5 mr-2 text-[#F4A261]" />
              Quick Links
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link, index) => (
                <li key={index}>
                  <Link
                    to={link.href}
                    className="flex items-center text-gray-300 hover:text-[#F4A261] transition-colors group"
                  >
                    <link.icon className="w-4 h-4 mr-3 group-hover:scale-110 transition-transform" />
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Property Types */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
          >
            <h4 className="text-lg font-semibold mb-6 flex items-center">
              <Building className="w-5 h-5 mr-2 text-[#F4A261]" />
              Property Types
            </h4>
            <ul className="space-y-3">
              {propertyTypes.map((type, index) => (
                <li key={index}>
                  <Link
                    to={type.href}
                    className="text-gray-300 hover:text-[#F4A261] hover:pl-2 transition-all"
                  >
                    {type.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Contact Info */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.3 }}
          >
            <h4 className="text-lg font-semibold mb-6 flex items-center">
              <Phone className="w-5 h-5 mr-2 text-[#F4A261]" />
              Contact Us
            </h4>
            <div className="space-y-4">
              <div className="flex items-center">
                <MapPin className="w-5 h-5 mr-3 text-[#F4A261] flex-shrink-0" />
                <span className="text-gray-300 text-sm">
                  123 Real Estate Ave, Property City, PC 12345
                </span>
              </div>
              <div className="flex items-center">
                <Phone className="w-5 h-5 mr-3 text-[#F4A261] flex-shrink-0" />
                <a href="tel:+1234567890" className="text-gray-300 hover:text-[#F4A261] transition-colors text-sm">
                  +1 (234) 567-8900
                </a>
              </div>
              <div className="flex items-center">
                <Mail className="w-5 h-5 mr-3 text-[#F4A261] flex-shrink-0" />
                <a href="mailto:info@estatehub.com" className="text-gray-300 hover:text-[#F4A261] transition-colors text-sm">
                  info@estatehub.com
                </a>
              </div>
            </div>

            {/* Trust Badges */}
            <div className="mt-6 pt-6 border-t border-white/10">
              <h5 className="text-sm font-semibold mb-3 text-gray-200">Trusted & Certified</h5>
              <div className="flex space-x-4">
                <div className="flex items-center text-xs text-gray-300">
                  <Shield className="w-4 h-4 mr-1 text-[#F4A261]" />
                  Verified
                </div>
                <div className="flex items-center text-xs text-gray-300">
                  <Award className="w-4 h-4 mr-1 text-[#F4A261]" />
                  Licensed
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Services Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.4 }}
          className="mt-16 pt-8 border-t border-white/10"
        >
          <h4 className="text-lg font-semibold mb-6 text-center">Our Services</h4>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {services.map((service, index) => (
              <Link
                key={index}
                to={service.href}
                className="text-center p-4 rounded-lg bg-white/5 hover:bg-white/10 transition-all group"
              >
                <span className="text-sm text-gray-300 group-hover:text-[#F4A261] transition-colors">
                  {service.name}
                </span>
              </Link>
            ))}
          </div>
        </motion.div>

        {/* Newsletter Signup */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.5 }}
          className="mt-16 pt-8 border-t border-white/10"
        >
          <div className="text-center max-w-2xl mx-auto">
            <h4 className="text-2xl font-semibold mb-4">Stay Updated</h4>
            <p className="text-gray-300 mb-6">
              Get the latest property listings and real estate news delivered to your inbox
            </p>
            <form className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
              <input
                type="email"
                placeholder="Enter your email address"
                className="flex-1 px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-gray-400 focus:ring-2 focus:ring-[#F4A261] focus:border-transparent"
              />
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                type="submit"
                className="px-6 py-3 bg-[#F4A261] text-[#264653] font-semibold rounded-lg hover:bg-[#E76F51] transition-colors"
              >
                Subscribe
              </motion.button>
            </form>
          </div>
        </motion.div>

        {/* Bottom Bar */}
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center">
          <p className="text-gray-300 text-sm">
            © {currentYear} EstateHub. All rights reserved. Made with{' '}
            <Heart className="w-4 h-4 inline text-red-400 mx-1" />
            for property seekers.
          </p>
          <div className="flex space-x-6 mt-4 md:mt-0">
            <Link to="/privacy" className="text-gray-300 hover:text-[#F4A261] text-sm transition-colors">
              Privacy Policy
            </Link>
            <Link to="/terms" className="text-gray-300 hover:text-[#F4A261] text-sm transition-colors">
              Terms of Service
            </Link>
            <Link to="/cookies" className="text-gray-300 hover:text-[#F4A261] text-sm transition-colors">
              Cookie Policy
            </Link>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      {showScrollTop && (
        <motion.button
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0 }}
          onClick={scrollToTop}
          className="fixed bottom-8 right-8 w-12 h-12 bg-[#F4A261] text-[#264653] rounded-full shadow-lg hover:bg-[#E76F51] hover:text-white transition-all z-50 flex items-center justify-center"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
        >
          <ArrowUp className="w-6 h-6" />
        </motion.button>
      )}
    </footer>
  );
};
