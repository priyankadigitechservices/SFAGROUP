import React from "react";
import { useLanguage } from '../contexts/LanguageContext';
import { 
  Shield, 
  User, 
  Lock, 
  AlertTriangle, 
  CreditCard, 
  Database,
  Server,
  RefreshCw,
  XCircle,
  Scale,
  Mail
} from 'lucide-react';
import DeveloperFooter from '../components/DeveloperFooter';

const TermsOfService = () => {
  const { language } = useLanguage();

  const sections = [
    {
      icon: User,
      title: "1. Eligibility",
      color: "blue",
      content: [
        "Be an active or authorized Railway staff member",
        "Provide accurate information during registration",
        "Use the platform according to the rules of the SFA Group"
      ]
    },
    {
      icon: Lock,
      title: "2. Account Responsibilities",
      color: "purple",
      content: [
        "Maintaining confidentiality of your login details",
        "Ensuring your information is accurate",
        "Not sharing your account with unauthorized persons"
      ],
      note: "We may disable accounts found violating rules or misusing data."
    },
    {
      icon: Shield,
      title: "3. Service Usage",
      color: "red",
      content: [
        "Upload false documents",
        "Impersonate another person",
        "Attempt to hack, modify, or disrupt the system",
        "Misuse admin privileges",
        "Submit fraudulent contribution or membership forms"
      ],
      prefix: "You agree NOT to:",
      note: "Violation may lead to suspension and legal action."
    },
    {
      icon: CreditCard,
      title: "4. Payments & Contributions",
      color: "green",
      content: [
        "Contribution amounts are fixed according to SFA policies",
        "Payment records are stored securely",
        "No refunds are provided unless approved by the SFA committee"
      ]
    },
    {
      icon: Database,
      title: "5. Data Usage",
      color: "indigo",
      content: [
        "Membership verification",
        "Financial assistance processing",
        "Administrative workflows"
      ],
      prefix: "Your data is used only for:",
      note: "Refer to our Privacy Policy for full details."
    },
    {
      icon: Server,
      title: "6. Service Availability",
      color: "orange",
      content: [
        "Uninterrupted availability of the platform",
        "Error-free operation",
        "Continuous access during maintenance windows"
      ],
      prefix: "We do not guarantee:",
      note: "However, we strive to ensure maximum uptime."
    },
    {
      icon: RefreshCw,
      title: "7. Modifications",
      color: "teal",
      content: [
        "Policies",
        "Features",
        "Terms"
      ],
      prefix: "We may update:",
      note: "Continued use of the platform means acceptance of updated terms."
    },
    {
      icon: XCircle,
      title: "8. Termination",
      color: "red",
      content: [
        "You violate these Terms",
        "You provide fraudulent details",
        "You misuse admin or member access"
      ],
      prefix: "We may suspend or terminate your access if:",
      note: "You may also request account deletion."
    },
    {
      icon: AlertTriangle,
      title: "9. Limitation of Liability",
      color: "yellow",
      content: [
        "Technical failures",
        "User misuse",
        "Incorrect data entered by users",
        "Actions taken by admins outside platform rules"
      ],
      prefix: "SFA Group is not liable for:"
    },
    // {
    //   icon: Scale,
    //   title: "10. Dispute Resolution",
    //   color: "gray",
    //   content: [
    //     "Only through internal grievance",
    //     "No jurisdiction for disputes",
    //     "Verdict Based on SFA Group's decision"
    //   ],
    //   prefix: "Disputes shall be resolved:"
    // }
  ];

  const getColorClasses = (color) => {
    const colors = {
      blue: "bg-blue-100 text-blue-600",
      purple: "bg-purple-100 text-purple-600",
      red: "bg-red-100 text-red-600",
      green: "bg-green-100 text-green-600",
      indigo: "bg-indigo-100 text-indigo-600",
      orange: "bg-orange-100 text-orange-600",
      teal: "bg-teal-100 text-teal-600",
      yellow: "bg-yellow-100 text-yellow-600",
      gray: "bg-gray-100 text-gray-600"
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white">
      {/* Main Content */}
      <div className="flex-grow py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 md:p-12 shadow-xl mb-8">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <Shield className="w-10 h-10 text-white" />
                </div>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
                Terms of Service
              </h1>
              <p className="text-blue-100 text-lg mb-2">
                SFA Group Platform
              </p>
              <p className="text-blue-200 text-sm">
                Last Updated: {new Date().toLocaleDateString('en-GB')}
              </p>
            </div>
          </div>

          {/* Introduction */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <p className="text-gray-700 text-lg leading-relaxed">
              These Terms govern your use of the SFA Group platform ("Service"). 
              By accessing or using the platform, you agree to these Terms.
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-6">
            {sections.map((section, index) => {
              const Icon = section.icon;
              return (
                <div 
                  key={index}
                  className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-shadow"
                >
                  {/* Section Header */}
                  <div className="bg-gradient-to-r from-gray-50 to-gray-100 p-6 border-b border-gray-200">
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getColorClasses(section.color)}`}>
                        <Icon className="w-6 h-6" />
                      </div>
                      <h2 className="text-2xl font-bold text-gray-900">
                        {section.title}
                      </h2>
                    </div>
                  </div>

                  {/* Section Content */}
                  <div className="p-6">
                    {section.prefix && (
                      <p className="font-semibold text-gray-800 mb-3">
                        {section.prefix}
                      </p>
                    )}
                    <ul className="space-y-3">
                      {section.content.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-3">
                          <div className="w-2 h-2 bg-blue-600 rounded-full mt-2 flex-shrink-0"></div>
                          <span className="text-gray-700 leading-relaxed">{item}</span>
                        </li>
                      ))}
                    </ul>
                    {section.note && (
                      <div className="mt-4 p-4 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
                        <p className="text-sm text-amber-900">
                          <strong>Note:</strong> {section.note}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Contact Section */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 shadow-xl">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <Mail className="w-6 h-6 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">
                11. Contact
              </h2>
              <p className="text-blue-100 mb-4">
                For questions, support, or complaints:
              </p>
              <a 
                href="mailto:support@sfa-group.in"
                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold"
              >
                <Mail className="w-5 h-5" />
                support@sfa-group.in
              </a>
            </div>
          </div>

          {/* Acceptance Notice */}
          <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center">
              <p className="text-gray-700 text-lg">
                By using the SFA Group platform, you acknowledge that you have read, 
                understood, and agree to be bound by these Terms of Service.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Developer Footer */}
      <DeveloperFooter />
    </div>
  );
};

export default TermsOfService;
