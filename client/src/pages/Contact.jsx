import { useState, useRef } from 'react';
import emailjs from '@emailjs/browser';
import { motion } from 'framer-motion';
import { Mail, Phone, MapPin, Send, Loader2, Facebook, Twitter, Instagram, Linkedin, Clock, MessageSquare } from 'lucide-react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Add these coordinates for your location
const position = [-17.8216, 31.0492]; // Replace with your actual coordinates

export const Contact = () => {
  const form = useRef();
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState({ show: false, success: false, message: '' });
  const [activeTab, setActiveTab] = useState('message');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setStatus({ show: false, success: false, message: '' });

    try {
      const result = await emailjs.sendForm(
        import.meta.env.VITE_EMAILJS_SERVICE_ID,
        import.meta.env.VITE_EMAILJS_TEMPLATE_ID,
        form.current,
        import.meta.env.VITE_EMAILJS_PUBLIC_KEY
      );

      if (result.text === 'OK') {
        setStatus({
          show: true,
          success: true,
          message: 'Message sent successfully! We will get back to you soon.'
        });
        form.current.reset();
      }
    } catch (error) {
      setStatus({
        show: true,
        success: false,
        message: 'Failed to send message. Please try again later.'
      });
    } finally {
      setLoading(false);
    }
  };

  const faqs = [
    {
      question: "How can I search for properties?",
      answer: "You can use our search page to filter properties by location, type, price range, and other criteria. Advanced filters are available to help you find exactly what you're looking for."
    },
    {
      question: "What documents do I need to rent a property?",
      answer: "Typically, you'll need proof of identity, proof of income, employment verification, and references from previous landlords. Additional documents may be required depending on the property."
    },
    {
      question: "How do I schedule a property viewing?",
      answer: "You can schedule a viewing directly from the property listing page or by contacting our office. We offer both in-person and virtual tours for most properties."
    },
    {
      question: "What are the payment methods accepted?",
      answer: "We accept bank transfers, credit cards, and mobile payment solutions. All transactions are processed securely through our platform."
    }
  ];

  const socialLinks = [
    { icon: Facebook, name: "Facebook", url: "https://facebook.com", color: "#1877F2" },
    { icon: Twitter, name: "Twitter", url: "https://twitter.com", color: "#1DA1F2" },
    { icon: Instagram, name: "Instagram", url: "https://instagram.com", color: "#E4405F" },
    { icon: Linkedin, name: "LinkedIn", url: "https://linkedin.com", color: "#0A66C2" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#264653] to-[#2A9D8F] text-white pt-16 sm:pt-20 pb-12 sm:pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <h1 className="text-4xl md:text-5xl font-bold mb-6">
              Get in Touch
            </h1>
            <p className="text-xl text-gray-200 max-w-3xl mx-auto">
              Have questions about our properties or services? We're here to help!
            </p>
            
            <div className="flex flex-wrap justify-center gap-4 mt-10">
              <a 
                href="tel:+2637842286089" 
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-[#264653] rounded-full font-medium hover:bg-opacity-90 transition-all"
              >
                <Phone className="w-5 h-5" />
                <span>Call Us</span>
              </a>
              <a 
                href="mailto:info@epicrealestate.com" 
                className="inline-flex items-center gap-2 px-6 py-3 bg-[#E76F51] text-white rounded-full font-medium hover:bg-opacity-90 transition-all"
              >
                <Mail className="w-5 h-5" />
                <span>Email Us</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        {/* Tabs Navigation */}
        <div className="flex flex-wrap justify-center gap-2 mb-12">
          <button
            onClick={() => setActiveTab('message')}
            className={`px-6 py-3 font-medium rounded-full transition-colors ${
              activeTab === 'message' 
                ? 'bg-[#2A9D8F] text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" /> 
              Contact Form
            </span>
          </button>
          <button
            onClick={() => setActiveTab('map')}
            className={`px-6 py-3 font-medium rounded-full transition-colors ${
              activeTab === 'map' 
                ? 'bg-[#2A9D8F] text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <MapPin className="w-5 h-5" /> 
              Find Us
            </span>
          </button>
          <button
            onClick={() => setActiveTab('faq')}
            className={`px-6 py-3 font-medium rounded-full transition-colors ${
              activeTab === 'faq' 
                ? 'bg-[#2A9D8F] text-white' 
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <span className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" /> 
              FAQs
            </span>
          </button>
        </div>

        {/* Tab Content */}
        <div className="mb-16">
          {/* Contact Form Tab */}
          {activeTab === 'message' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
              {/* Contact Information */}
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.6 }}
              >
                <h2 className="text-2xl font-bold text-gray-900 mb-8">
                  Contact Information
                </h2>
                <div className="space-y-6">
                  <div className="flex items-start space-x-4">
                    <MapPin className="w-6 h-6 text-[#2A9D8F] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Address</h3>
                      <p className="text-gray-600 mt-1">
                        2084 Aspindale Park<br />
                        Harare
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <Phone className="w-6 h-6 text-[#2A9D8F] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Phone</h3>
                      <p className="text-gray-600 mt-1">+263 784286089</p>
                    </div>
                  </div>

                  <div className="flex items-start space-x-4">
                    <Mail className="w-6 h-6 text-[#2A9D8F] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Email</h3>
                      <p className="text-gray-600 mt-1">info@epicrealestate.com</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-4">
                    <Clock className="w-6 h-6 text-[#2A9D8F] flex-shrink-0 mt-1" />
                    <div>
                      <h3 className="font-semibold text-gray-900">Business Hours</h3>
                      <div className="space-y-1 text-gray-600 mt-1">
                        <p>Monday - Friday: 9:00 AM - 6:00 PM</p>
                        <p>Saturday: 10:00 AM - 4:00 PM</p>
                        <p>Sunday: Closed</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-10">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Follow Us
                  </h3>
                  <div className="flex space-x-4">
                    {socialLinks.map((social) => (
                      <a 
                        key={social.name}
                        href={social.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-10 h-10 rounded-full flex items-center justify-center transition-transform hover:scale-110"
                        style={{ backgroundColor: social.color }}
                      >
                        <social.icon className="w-5 h-5 text-white" />
                      </a>
                    ))}
                  </div>
                </div>
              </motion.div>

              {/* Contact Form */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
              >
                <div className="bg-white rounded-xl shadow-lg p-8">
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">
                    Send us a Message
                  </h2>

                  <form ref={form} onSubmit={handleSubmit} className="space-y-6">
                    <input type="hidden" name="to_name" value="Talent Mundwa" />
                    <div>
                      <label htmlFor="user_name" className="block text-sm font-medium text-gray-700 mb-1">
                        Full Name
                      </label>
                      <input
                        type="text"
                        name="from_name"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label htmlFor="user_email" className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        name="from_email"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="subject" className="block text-sm font-medium text-gray-700 mb-1">
                        Subject
                      </label>
                      <input
                        type="text"
                        name="subject"
                        required
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label htmlFor="message" className="block text-sm font-medium text-gray-700 mb-1">
                        Message
                      </label>
                      <textarea
                        name="message"
                        required
                        rows={4}
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#2A9D8F] focus:border-transparent"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="w-full bg-[#2A9D8F] text-white py-3 rounded-lg font-medium hover:bg-[#264653] transition-colors flex items-center justify-center"
                    >
                      {loading ? (
                        <>
                          <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                          Sending...
                        </>
                      ) : (
                        <>
                          <Send className="w-5 h-5 mr-2" />
                          Send Message
                        </>
                      )}
                    </button>
                  </form>

                  {status.show && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className={`mt-4 p-4 rounded-lg ${
                        status.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                      }`}
                    >
                      {status.message}
                    </motion.div>
                  )}
                </div>
              </motion.div>
            </div>
          )}

          {/* Map Tab */}
          {activeTab === 'map' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Our Location</h2>
              <div className="bg-white p-4 rounded-xl shadow-lg">
                <div className="w-full h-[500px] rounded-lg overflow-hidden">
                  <MapContainer 
                    center={position} 
                    zoom={15} 
                    style={{ height: '100%', width: '100%' }}
                  >
                    <TileLayer
                      attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                      url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                    />
                    <Marker position={position}>
                      <Popup>
                        <div className="p-2">
                          <h3 className="font-bold">Epic Real Estate</h3>
                          <p>2084 Aspindale Park, Harare</p>
                          <p className="mt-2">Phone: +263 784286089</p>
                        </div>
                      </Popup>
                    </Marker>
                  </MapContainer>
                </div>
                
                <div className="mt-6 p-4 bg-gray-100 rounded-lg">
                  <h3 className="font-semibold text-lg mb-2">Getting Here</h3>
                  <p className="text-gray-700">
                    Our office is conveniently located in Aspindale Park, easy to reach by public transportation or car. 
                    There's plenty of parking available on site for visitors.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
          
          {/* FAQ Tab */}
          {activeTab === 'faq' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <h2 className="text-2xl font-bold text-gray-900 mb-8">Frequently Asked Questions</h2>
              <div className="space-y-6">
                {faqs.map((faq, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white rounded-xl shadow-md p-6"
                  >
                    <h3 className="text-xl font-semibold text-gray-900 mb-3">{faq.question}</h3>
                    <p className="text-gray-600">{faq.answer}</p>
                  </motion.div>
                ))}
              </div>
              
              <div className="mt-10 bg-[#264653] text-white p-8 rounded-xl shadow-lg">
                <h3 className="text-xl font-bold mb-4">Didn't find what you're looking for?</h3>
                <p className="mb-6">Our team is here to answer any questions you might have about our services.</p>
                <button
                  onClick={() => setActiveTab('message')}
                  className="inline-flex items-center px-6 py-3 bg-[#E76F51] rounded-lg font-medium hover:bg-opacity-90 transition-all"
                >
                  <Mail className="w-5 h-5 mr-2" />
                  Contact Us
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
};

