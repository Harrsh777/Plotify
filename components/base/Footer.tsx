"use client";

import React, { useState } from "react";
import {
  FiInstagram, FiTwitter, FiYoutube, FiLinkedin, FiGithub,
  FiMapPin, FiPhone, FiMail
} from "react-icons/fi";
import { RiBuilding2Line } from "react-icons/ri";
import { motion } from "framer-motion";
import Link from "next/link";
import { CONTACT } from "@/lib/constants/contact";

const SOCIAL_LINKS = [
  { icon: <FiInstagram size={18} />, url: "#", name: "Instagram" },
  { icon: <FiTwitter size={18} />, url: "#", name: "Twitter" },
  { icon: <FiYoutube size={18} />, url: "https://www.youtube.com/@Plotify", name: "YouTube" },
  { icon: <FiLinkedin size={18} />, url: "#", name: "LinkedIn" },
  { icon: <FiGithub size={18} />, url: "#", name: "GitHub" }
];

// Label and destination live together, replacing the old nested ternary lookup
const QUICK_LINKS = [
  { label: "Add a Property", href: "/addhome" },
  { label: "About Us", href: "/aboutus" },
  { label: "Contact", href: "/contact" },
  { label: "Services", href: "/aboutus" },
];

const POLICIES = ["Privacy Policy", "Terms of Service", "Cookie Policy"];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const Footer: React.FC = () => {
  const [email, setEmail] = useState("");
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [emailError, setEmailError] = useState("");

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();

    if (!EMAIL_PATTERN.test(email.trim())) {
      setEmailError("Please enter a valid email address.");
      return;
    }

    setEmailError("");
    setIsSubscribed(true);
    setEmail("");
    setTimeout(() => setIsSubscribed(false), 3000);
  };

  const handleLogoClick = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="bg-black text-gray-300 pt-12 pb-6 w-full border-t border-gray-800 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden="true">
        <div className="absolute -bottom-20 -left-20 w-64 h-64 rounded-full bg-blue-900 opacity-10 blur-3xl"></div>
        <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-purple-900 opacity-10 blur-3xl"></div>
      </div>

      <div className="container mx-auto px-4 md:px-8 lg:px-16 relative z-10">
        {/* Main Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          {/* Brand Column */}
          <div className="col-span-1 md:col-span-2 lg:col-span-2">
            <motion.button
              type="button"
              onClick={handleLogoClick}
              aria-label="Scroll back to top"
              className="cursor-pointer mb-4 group text-left"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <div className="flex items-center space-x-3">
                <motion.div
                  className="p-2 bg-blue-600 rounded-lg"
                  whileHover={{ rotate: 10 }}
                >
                  <RiBuilding2Line className="text-white text-xl" aria-hidden="true" />
                </motion.div>
                <span className="text-white font-bold text-2xl tracking-tight bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
                  THE PLOTIFY
                </span>
              </div>
              <p className="text-gray-400 text-sm mt-3 leading-relaxed max-w-md">
                Redefining real estate experiences with cutting-edge technology and unparalleled service.
              </p>
            </motion.button>

            {/* Social Icons: the tooltip is pure CSS, so no hover state is tracked in React */}
            <div className="flex space-x-3 mt-4">
              {SOCIAL_LINKS.map((item) => (
                <motion.a
                  key={item.name}
                  href={item.url}
                  className="group text-gray-400 hover:text-white transition-colors p-2.5 bg-gray-900 rounded-lg hover:bg-gray-800 relative focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
                  aria-label={item.name}
                  whileHover={{ y: -3 }}
                >
                  {item.icon}
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-8 left-1/2 -translate-x-1/2 whitespace-nowrap rounded bg-gray-800 px-2 py-1 text-xs text-white opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  >
                    {item.name}
                  </span>
                </motion.a>
              ))}
            </div>

            {/* Newsletter signup */}
            <form onSubmit={handleSubscribe} noValidate className="mt-6 max-w-md">
              <label htmlFor="footer-newsletter" className="block text-sm text-gray-400 mb-2">
                Get new listings in your inbox
              </label>
              <div className="flex gap-2">
                <input
                  id="footer-newsletter"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (emailError) setEmailError("");
                  }}
                  placeholder="you@example.com"
                  aria-invalid={!!emailError}
                  aria-describedby="footer-newsletter-status"
                  className="flex-1 rounded-lg border border-gray-800 bg-gray-900 px-4 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-500 focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
                >
                  Subscribe
                </button>
              </div>
              <p
                id="footer-newsletter-status"
                role="status"
                aria-live="polite"
                className={`mt-2 min-h-[1.25rem] text-xs ${emailError ? "text-red-400" : "text-green-400"}`}
              >
                {emailError || (isSubscribed ? "Thanks for subscribing!" : "")}
              </p>
            </form>
          </div>

          {/* Quick Links Column */}
          <div>
            <h3 className="text-white font-medium text-sm mb-4 uppercase tracking-wider flex items-center">
              <span className="w-3 h-0.5 bg-blue-500 mr-2"></span>
              Quick Links
            </h3>
            <ul className="space-y-2">
              {QUICK_LINKS.map((link) => (
                <motion.li
                  key={link.label}
                  whileHover={{ x: 5 }}
                >
                  <Link
                    href={link.href}
                    className="text-gray-400 hover:text-blue-400 transition-colors text-sm flex items-center group"
                  >
                    <span className="w-2 h-0.5 bg-gray-600 mr-3 group-hover:bg-blue-400 transition-colors"></span>
                    {link.label}
                  </Link>
                </motion.li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-white font-medium text-sm mb-4 uppercase tracking-wider flex items-center">
              <span className="w-3 h-0.5 bg-blue-500 mr-2"></span>
              Contact
            </h3>
            <ul className="space-y-3">
              <motion.li
                className="flex items-start"
                whileHover={{ x: 5 }}
              >
                <FiMapPin className="text-gray-500 mt-0.5 mr-3 flex-shrink-0" aria-hidden="true" />
                <span className="text-gray-400 text-sm">123 Real Estate Ave, Kanpur, UP 208001</span>
              </motion.li>
              <motion.li
                className="flex items-center"
                whileHover={{ x: 5 }}
              >
                <FiPhone className="text-gray-500 mr-3" aria-hidden="true" />
                <a
                  href={CONTACT.phoneHref}
                  className="text-gray-400 text-sm hover:text-blue-400 transition-colors"
                >
                  {CONTACT.phoneDisplay}
                </a>
              </motion.li>
              <motion.li
                className="flex items-center"
                whileHover={{ x: 5 }}
              >
                <FiMail className="text-gray-500 mr-3" aria-hidden="true" />
                <a
                  href={`mailto:${CONTACT.email}`}
                  className="text-gray-400 text-sm hover:text-blue-400 transition-colors"
                >
                  {CONTACT.email}
                </a>
              </motion.li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <motion.div
          className="border-t border-gray-800 my-6"
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          transition={{ duration: 0.5 }}
          viewport={{ once: true }}
        ></motion.div>

        <div className="flex justify-center items-center py-8">
          <p className="text-gray-600 text-sm">
            Crafted by{' '}
            <Link
              href="https://www.linkedin.com/in/Harrshh"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-800 font-medium underline transition-colors"
            >
              Harsh Srivastava
            </Link>
          </p>
        </div>

        {/* Bottom Bar */}
        <div className="flex flex-col md:flex-row justify-between items-center">
          <div className="text-gray-500 text-xs mb-3 md:mb-0">
            © {new Date().getFullYear()} The Plotify. All rights reserved.
          </div>
          <div className="flex flex-wrap justify-center gap-4 md:gap-6">
            {POLICIES.map((item) => (
              <motion.a
                key={item}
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
      </div>
    </footer>
  );
};

export default Footer;
