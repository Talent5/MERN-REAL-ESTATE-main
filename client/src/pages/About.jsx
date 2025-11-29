import { motion } from 'framer-motion';
import { Building, Users, Shield, Trophy, Globe, Phone, Award, Star, Clock, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export const About = () => {
  const features = [
    {
      icon: Building,
      title: "Premium Properties",
      description: "Access to exclusive listings and luxury real estate opportunities across the globe."
    },
    {
      icon: Users,
      title: "Expert Agents",
      description: "Our team of experienced professionals provides personalized service and expert guidance."
    },
    {
      icon: Shield,
      title: "Trusted Platform",
      description: "Secure transactions and verified listings ensure a safe real estate experience."
    },
    {
      icon: Trophy,
      title: "Industry Leader",
      description: "Award-winning service with over a decade of excellence in real estate."
    },
    {
      icon: Globe,
      title: "Global Reach",
      description: "Connected network of properties and clients spanning across international markets."
    },
    {
      icon: Phone,
      title: "24/7 Support",
      description: "Round-the-clock assistance for all your real estate needs and inquiries."
    }
  ];

  const stats = [
    { value: "12+", label: "Years Experience" },
    { value: "500+", label: "Properties Sold" },
    { value: "95%", label: "Client Satisfaction" },
    { value: "24/7", label: "Customer Support" }
  ];

  const team = [
    {
      name: "Sarah Johnson",
      role: "Chief Executive Officer",
      image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80"
    },
    {
      name: "Michael Chen",
      role: "Chief Operations Officer",
      image: "https://images.unsplash.com/photo-1560250097-0b93528c311a?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80"
    },
    {
      name: "Jessica Williams",
      role: "Head of Sales",
      image: "https://images.unsplash.com/photo-1573497019940-1c28c88b4f3e?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80"
    },
    {
      name: "David Rodriguez",
      role: "Senior Property Consultant",
      image: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=crop&w=634&q=80"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-[#264653] to-[#2A9D8F] text-white pt-16 sm:pt-20 pb-16 sm:pb-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="flex flex-col md:flex-row items-center justify-between"
          >
            <div className="md:w-1/2 mb-10 md:mb-0">
              <h1 className="text-4xl md:text-5xl font-bold mb-6">
                About Epic Real Estate
              </h1>
              <p className="text-xl text-gray-200 max-w-xl mb-8">
                Transforming the way people connect with their dream properties through
                innovation, trust, and exceptional service since 2013.
              </p>
              <Link 
                to="/contact" 
                className="inline-flex items-center px-6 py-3 bg-[#E76F51] rounded-lg font-medium hover:bg-[#F4A261] transition-colors"
              >
                Contact Us <ChevronRight className="w-5 h-5 ml-2" />
              </Link>
            </div>
            <div className="md:w-1/2">
              <motion.img 
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-1.2.1&ixid=MnwxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8&auto=format&fit=crop&w=1073&q=80" 
                alt="Modern building"
                className="rounded-lg shadow-xl"
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8 }}
              />
            </div>
          </motion.div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <p className="text-4xl md:text-5xl font-bold text-[#2A9D8F]">{stat.value}</p>
                <p className="text-gray-600 mt-2">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Mission Statement */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-2xl shadow-lg p-8 md:p-12"
        >
          <div className="flex flex-col md:flex-row items-center">
            <div className="md:w-1/3 mb-8 md:mb-0 md:mr-12">
              <Award className="w-24 h-24 text-[#E76F51] mx-auto" />
            </div>
            <div className="md:w-2/3">
              <h2 className="text-3xl font-bold text-gray-900 mb-6">Our Mission</h2>
              <p className="text-lg text-gray-600">
                At Epic Real Estate, we're committed to revolutionizing the real estate
                industry by providing a seamless, transparent, and efficient platform
                for buyers, sellers, and renters. Our innovative approach combines
                cutting-edge technology with personalized service to create exceptional
                real estate experiences.
              </p>
              <div className="mt-8 flex flex-col sm:flex-row gap-4">
                <div className="flex items-center">
                  <Star className="w-5 h-5 text-[#E76F51] mr-2" />
                  <span className="text-gray-700">Excellence in Service</span>
                </div>
                <div className="flex items-center">
                  <Clock className="w-5 h-5 text-[#E76F51] mr-2" />
                  <span className="text-gray-700">Timely Results</span>
                </div>
                <div className="flex items-center">
                  <Shield className="w-5 h-5 text-[#E76F51] mr-2" />
                  <span className="text-gray-700">Total Security</span>
                </div>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Features Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Why Choose Us</h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            We combine industry expertise with innovative technology to deliver exceptional real estate services.
          </p>
        </motion.div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow border-t-4 border-[#2A9D8F]"
            >
              <feature.icon className="w-12 h-12 text-[#2A9D8F] mb-4" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">
                {feature.title}
              </h3>
              <p className="text-gray-600">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Team Section */}
      <div className="bg-gray-100 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div 
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Meet Our Leadership Team</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Our experienced professionals are dedicated to providing exceptional service.
            </p>
          </motion.div>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {team.map((member, index) => (
              <motion.div
                key={member.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="bg-white rounded-xl overflow-hidden shadow-md hover:shadow-lg transition-shadow"
              >
                <img 
                  src={member.image} 
                  alt={member.name} 
                  className="w-full h-64 object-cover"
                />
                <div className="p-6">
                  <h3 className="text-xl font-semibold text-gray-900 mb-1">
                    {member.name}
                  </h3>
                  <p className="text-[#2A9D8F]">{member.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ delay: 0.2 }}
        className="bg-[#264653] text-white py-16"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-6">
            Ready to Find Your Dream Property?
          </h2>
          <p className="text-lg text-gray-200 mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied clients who have found their perfect home
            through Epic Real Estate.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/search"
              className="inline-block bg-[#E76F51] text-white px-8 py-3 rounded-lg font-medium hover:bg-[#F4A261] transition-colors"
            >
              Browse Properties
            </Link>
            <Link
              to="/contact"
              className="inline-block bg-transparent border border-white text-white px-8 py-3 rounded-lg font-medium hover:bg-white hover:text-[#264653] transition-colors"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
};
