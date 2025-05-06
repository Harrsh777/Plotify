"use client";

import React, { useState } from "react";
import { 
  FiInstagram, FiTwitter, FiYoutube, FiLinkedin, FiGithub, 
  FiMapPin, FiPhone, FiMail, FiArrowRight 
} from "react-icons/fi";
import { RiBuilding2Line } from "react-icons/ri";
import { motion } from "framer-motion";

const Footer: React.FC = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [hoveredItem, setHoveredItem] = useState<number | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail("");
      setTimeout(() => setIsSubscribed(false), 3000);
    }
  };

  const handleLogoClick = () => window.scrollTo({ top: 0, behavior: 'smooth' });
  const handleDeveloperClick = () => window.open("https://www.linkedin.com/in/Harrshh", "_blank");

  const socialLinks = [
    { icon: <FiInstagram size={18} />, url: "#", name: "Instagram" },
    { icon: <FiTwitter size={18} />, url: "#", name: "Twitter" },
    { icon: <FiYoutube size={18} />, url: "https://www.youtube.com/@Plotify", name: "YouTube" },
    { icon: <FiLinkedin size={18} />, url: "#", name: "LinkedIn" },
    { icon: <FiGithub size={18} />, url: "#", name: "GitHub" }
  ];

  const footerLinks = {
    advertisers: ['Advertise', 'Add a Property', 'Digital Feeds', 'Customer Portal', 'Community Voice'],
    marketplace: ['Apartamentos.com', 'Apartments Canada', 'ApartmentFinder', 'ForRent', 'HomeLiving.com'],
    neighborhoods: ['Kidwai Nagar', 'Swaroop Nagar', 'Vijay Nagar', 'Panki', 'Mall Road']
  };

  const policies = ['Privacy Policy', 'Terms of Service', 'Cookie Policy'];

  return (
    <footer className="bg-gray-950 text-gray-300 pt-20 pb-8 w-full border-t border-gray-800 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-blue-900 opacity-10 blur-3xl"></div>
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-purple-900 opacity-10 blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 md:px-8 lg:px-16 relative z-10">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-16">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <motion.div 
              onClick={handleLogoClick} 
              className="cursor-pointer mb-8 group"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center space-x-3">
                <motion.div 
                  className="p-2 bg-blue-600 rounded-lg"
                  whileHover={{ rotate: 10 }}
                >
                  <RiBuilding2Line className="text-white text-xl" />
                </motion.div>
                <span className="text-white font-bold text-2xl tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  THE PLOTIFY
                </span>
              </div>
              <p className="text-gray-400 text-sm mt-4 leading-relaxed max-w-md">
                Redefining real estate experiences with cutting-edge technology and unparalleled service.
              </p>
            </motion.div>
            
            {/* Newsletter Subscription */}
            <div className="mt-8">
              <h3 className="text-white font-medium text-sm mb-4 uppercase tracking-wider">
                Stay Updated
              </h3>
              {isSubscribed ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-green-900/30 text-green-400 p-3 rounded-lg text-sm border border-green-800"
                >
                  Thanks for subscribing! We'll keep you updated.
                </motion.div>
              ) : (
                <form onSubmit={handleSubscribe} className="relative">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Your email address"
                    className="w-full bg-gray-900 border border-gray-700 rounded-lg py-3 px-4 pr-12 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                  <button
                    type="submit"
                    className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-blue-600 hover:bg-blue-700 text-white p-2 rounded-lg transition-colors"
                  >
                    <FiArrowRight />
                  </button>
                </form>
              )}
            </div>

            {/* Social Icons */}
            <div className="flex space-x-3 mt-8">
              {socialLinks.map((item, index) => (
                <motion.a
                  key={index}
                  href={item.url}
                  className="text-gray-400 hover:text-white transition-colors p-2.5 bg-gray-900 rounded-lg hover:bg-gray-800 relative"
                  aria-label={item.name}
                  whileHover={{ y: -3 }}
                  onMouseEnter={() => setHoveredItem(index)}
                  onMouseLeave={() => setHoveredItem(null)}
                >
                  {item.icon}
                  {hoveredItem === index && (
                    <motion.span
                      className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded whitespace-nowrap"
                      initial={{ opacity: 0, y: 5 }}
                      animate={{ opacity: 1, y: 0 }}
                    >
                      {item.name}
                    </motion.span>
                  )}
                </motion.a>
              ))}
            </div>
          </div>

          {/* Quick Links Columns */}
          {Object.entries(footerLinks).map(([category, items], colIndex) => (
            <div key={category}>
              <h3 className="text-white font-medium text-sm mb-6 uppercase tracking-wider flex items-center">
                <span className="w-3 h-0.5 bg-blue-500 mr-2"></span>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </h3>
              <ul className="space-y-3">
                {items.map((item, index) => (
                  <motion.li 
                    key={index}
                    whileHover={{ x: 5 }}
                  >
                    <a 
                      href={category === 'advertisers' && index === 1 ? "/admin" : "#"} 
                      className="text-gray-400 hover:text-blue-400 transition-colors text-sm flex items-center group"
                    >
                      <span className="w-2 h-0.5 bg-gray-600 mr-3 group-hover:bg-blue-400 transition-colors"></span>
                      {item}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h3 className="text-white font-medium text-sm mb-6 uppercase tracking-wider flex items-center">
              <span className="w-3 h-0.5 bg-blue-500 mr-2"></span>
              Contact
            </h3>
            <ul className="space-y-4">
              <motion.li 
                className="flex items-start"
                whileHover={{ x: 5 }}
              >
                <FiMapPin className="text-gray-500 mt-0.5 mr-3 flex-shrink-0" />
                <span className="text-gray-400 text-sm">123 Real Estate Ave, Kanpur, UP 208001</span>
              </motion.li>
              <motion.li 
                className="flex items-center"
                whileHover={{ x: 5 }}
              >
                <FiPhone className="text-gray-500 mr-3" />
                <span className="text-gray-400 text-sm">+91 98765 43210</span>
              </motion.li>
              <motion.li 
                className="flex items-center"
                whileHover={{ x: 5 }}
              >
                <FiMail className="text-gray-500 mr-3" />
                <a 
                  href="mailto:contact@Plotify.com" 
                  className="text-gray-400 text-sm hover:text-blue-400 transition-colors"
                >
                  contact@Plotify.com
                </a>
              </motion.li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <motion.div 
          className="border-t border-gray-800 my-10"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        ></motion.div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-500 text-xs mb-4 md:mb-0">
            © {new Date().getFullYear()} The Plotify. All rights reserved.
          </div>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {policies.map((item, index) => (
              <motion.a
                key={index}
                href="#"
                className="text-gray-500 hover:text-gray-300 transition-colors text-xs"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {item}
              </motion.a>
            ))}
          </div>
        </div>

        {/* Developer Credit */}
        {/* Developer Credit */}
<motion.div 
  className="flex justify-center mt-8"
  initial={{ opacity: 0 }}
  whileInView={{ opacity: 1 }}
  transition={{ delay: 0.2 }}
  viewport={{ once: true }}
>
  <motion.div
    className="text-gray-500 text-xs flex items-center"
  >
    <span>Crafted with care by </span>
    <motion.button
      onClick={() => window.open("https://www.linkedin.com/in/Harrshh", "_blank")}
      className="hover:text-blue-400 transition-colors flex items-center group ml-1"
      whileHover={{ scale: 1.05 }}
    >
      <span className="group-hover:underline">Harsh</span>
      <motion.div
        className="ml-0.5"
        animate={{ x: [0, 2, 0] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
      >
        <FiLinkedin size={12} />
      </motion.div>
    </motion.button>
    <span className="mx-1">and</span>
    <motion.button
      onClick={() => window.open("https://www.linkedin.com/in/palak-singh-455191321/", "_blank")}
      className="hover:text-blue-400 transition-colors flex items-center group"
      whileHover={{ scale: 1.05 }}
    >
      <span className="group-hover:underline">Palak</span>
      <motion.div
        className="ml-0.5"
        animate={{ x: [0, 2, 0] }}
        transition={{ repeat: Infinity, duration: 1.5, delay: 0.3 }}
      >
        <FiLinkedin size={12} />
      </motion.div>
    </motion.button>
  </motion.div>
</motion.div>
      </div>
    </footer>
  );
};

export default Footer;
