import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useLanguage } from "../../contexts/LanguageContext";
import { Globe } from "lucide-react";

export default function Header() {
  const { language, toggleLanguage, t } = useLanguage();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-200/50 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo Section */}
          <button
            onClick={() => navigate("/")}
            className="flex items-center gap-3 group"
          >
            <div className="relative">
              <img
                src="/SFA-Logo.png"
                alt="SFA Logo"
                className="w-12 h-12 object-cover rounded-lg transition-transform group-hover:scale-105"
              />
            </div>
            <div className="hidden sm:flex flex-col items-start">
              <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-blue-800 bg-clip-text text-transparent">
                SFA Group
              </h1>
              <p className="text-xs text-gray-500">
                Special Financial Assistance Group
              </p>
            </div>
          </button>

          {/* Navigation Section */}
          <nav className="flex items-center gap-2 sm:gap-4">
            {/* About Link - Now visible on mobile */}
            <Link
              to="/about"
              className="flex items-center px-3 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
            >
              {t("about")}
            </Link>

            {/* Language Toggle */}
            <button
              onClick={toggleLanguage}
              className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-gradient-to-r from-gray-50 to-gray-100 hover:from-blue-50 hover:to-blue-100 border border-gray-200 hover:border-blue-300 rounded-lg transition-all shadow-sm hover:shadow"
              title={
                language === "en" ? "Switch to Hindi" : "Switch to English"
              }
            >
              <Globe className="w-4 h-4 text-blue-600" />
              <span className="hidden sm:inline">
                {language === "en" ? "हिंदी" : "English"}
              </span>
            </button>

            {/* Login Button */}
            <Link to="/login">
              <button className="px-4 py-2 text-sm font-medium text-gray-700 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all">
                {t("login")}
              </button>
            </Link>

            {/* Sign Up Button - Premium Style */}
            <Link to="/register">
              <button className="px-4 py-2 text-sm font-medium text-white bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-lg transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5">
                {t("signUp")}
              </button>
            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
}
