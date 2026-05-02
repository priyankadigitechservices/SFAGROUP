import { Link } from "react-router-dom";
import {
  Train,
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
} from "lucide-react";

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-gray-200">
      <div className="container mx-auto px-4 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Organization Info */}
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <div className="bg-blue-600 p-1.5 rounded-full">
                <Train className="h-5 w-5 text-white" />
              </div>
              <span className="font-bold text-lg text-white">
                SFA Group
              </span>
            </div>
            <p className="text-sm">
              Providing financial assistance and support services to railway
              employees and their families since 1985.
            </p>
            <div className="flex space-x-3 pt-2">
              <Link to="#" className="hover:text-blue-400 transition-colors">
                <Facebook size={18} />
                <span className="sr-only">Facebook</span>
              </Link>
              <Link to="#" className="hover:text-blue-400 transition-colors">
                <Twitter size={18} />
                <span className="sr-only">Twitter</span>
              </Link>
              <Link to="#" className="hover:text-blue-400 transition-colors">
                <Linkedin size={18} />
                <span className="sr-only">LinkedIn</span>
              </Link>
              <Link to="#" className="hover:text-blue-400 transition-colors">
                <Instagram size={18} />
                <span className="sr-only">Instagram</span>
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-semibold text-white mb-4">Quick Links</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/about"
                  className="hover:text-blue-400 transition-colors"
                >
                  About Us
                </Link>
              </li>
              <li>
                <Link
                  to="/services"
                  className="hover:text-blue-400 transition-colors"
                >
                  Our Services
                </Link>
              </li>
              <li>
                <Link
                  to="/eligibility"
                  className="hover:text-blue-400 transition-colors"
                >
                  Eligibility Criteria
                </Link>
              </li>
              <li>
                <Link
                  to="/apply"
                  className="hover:text-blue-400 transition-colors"
                >
                  How to Apply
                </Link>
              </li>
              <li>
                <Link
                  to="/faq"
                  className="hover:text-blue-400 transition-colors"
                >
                  FAQs
                </Link>
              </li>
              <li>
                <Link
                  to="/news"
                  className="hover:text-blue-400 transition-colors"
                >
                  News & Updates
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact Information */}
          <div>
            <h3 className="font-semibold text-white mb-4">Contact Us</h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start space-x-3">
                <MapPin size={18} className="flex-shrink-0 mt-0.5" />
                <span>
                  Railway Headquarters Building, Block A, Sector 12, New Delhi,
                  110001
                </span>
              </li>
              <li className="flex items-center space-x-3">
                <Phone size={18} />
                <span>+91 11 2345 6789</span>
              </li>
              <li className="flex items-center space-x-3">
                <Mail size={18} />
                <span>contact@railwaysfa.org</span>
              </li>
            </ul>
          </div>

          {/* Support */}
          <div>
            <h3 className="font-semibold text-white mb-4">Support</h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link
                  to="/help"
                  className="hover:text-blue-400 transition-colors"
                >
                  Help Center
                </Link>
              </li>
              <li>
                <Link
                  to="/contact"
                  className="hover:text-blue-400 transition-colors"
                >
                  Contact Support
                </Link>
              </li>
              <li>
                <Link
                  to="/feedback"
                  className="hover:text-blue-400 transition-colors"
                >
                  Submit Feedback
                </Link>
              </li>
              <li>
                <Link
                  to="/grievance"
                  className="hover:text-blue-400 transition-colors"
                >
                  Grievance Redressal
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-gray-700 my-6"></div>

        {/* Bottom Footer */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center text-sm gap-4">
          <p className="text-gray-400">
            © {currentYear} Railway Special Financial Assistance Group. All
            rights reserved.
          </p>
          <div className="flex flex-wrap gap-4 mt-2 md:mt-0">
            <Link
              to="/privacy-policy"
              className="hover:text-blue-400 text-gray-400 transition-colors"
            >
              Privacy Policy
            </Link>
            <Link
              to="/terms-of-service"
              className="hover:text-blue-400 text-gray-400 transition-colors"
            >
              Terms of Service
            </Link>
            <Link
              to="/accessibility"
              className="hover:text-blue-400 text-gray-400 transition-colors"
            >
              Accessibility
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
