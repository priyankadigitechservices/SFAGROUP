import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import {
  ShieldCheck,
  Database,
  Target,
  Share2,
  Clock,
  UserCheck,
  Cookie,
  Lock,
  Baby,
  UserCog,
  Mail,
  FileText,
  CheckCircle,
} from "lucide-react";
import DeveloperFooter from "../../components/DeveloperFooter";

const PrivacyPolicy = () => {
  const { language } = useLanguage();

  const sections = [
    {
      icon: Database,
      title: "1. Information We Collect",
      color: "blue",
      content: [
        "Full Name",
        "Phone Number",
        "Email Address",
        "Employee Details (Department, Sub-Department, Designation, Zone, Division)",
        "Documents uploaded for verification",
        "Login information (IP, device logs)",
        "Payment contribution records (we do not store banking details)",
      ],
      prefix: "We collect the following personal data:",
    },
    {
      icon: Target,
      title: "2. How We Use Your Data",
      color: "green",
      content: [
        "Verify your identity and membership",
        "Process your SFA application",
        "Enable approval workflows (HQ → Division → Zone / Admin levels)",
        "Send important alerts (SMS, email, notifications)",
        "Maintain contribution records",
        "Improve service reliability and security",
      ],
      prefix: "We use your data to:",
      note: "We never sell your data.",
    },
    {
      icon: FileText,
      title: "3. Legal Basis",
      color: "purple",
      content: [
        "Consent provided during signup",
        "Contractual necessity for providing SFA services",
      ],
      prefix: "Your data is processed under:",
      note: "You may withdraw your consent at any time.",
    },
    {
      icon: Share2,
      title: "4. Data Sharing",
      color: "orange",
      content: [
        "Authorized SFA administrators (HQ, Division, Zone, etc.)",
        "Service providers like SMS/email gateways",
      ],
      prefix: "We share your data only with:",
      note: "We do not share your data with advertisers or external agencies.",
    },
    {
      icon: Clock,
      title: "5. Data Retention",
      color: "indigo",
      content: [
        "Active members: data retained as long as your membership is active",
        "Deleted/Withdrawn users: data retained for 3 years",
        "System logs retained for 12 months",
      ],
      note: "You may request data deletion unless retention is required by law.",
    },
    {
      icon: UserCheck,
      title: "6. Your Rights (Under DPDPA 2023)",
      color: "teal",
      content: [
        "Access to your data",
        "Correction of inaccurate data",
        "Deletion of your data",
        "Withdrawal of consent",
        "Filing grievances",
      ],
      prefix: "You may request:",
      note: "Response time: 7 working days",
    },
    {
      icon: Cookie,
      title: "7. Cookies & Tracking",
      color: "yellow",
      content: [
        "Our website uses only essential cookies for authentication",
        "We do not use tracking or advertising cookies",
      ],
    },
    {
      icon: Lock,
      title: "8. Security Measures",
      color: "red",
      content: [
        "SSL/TLS encryption",
        "Bcrypt password hashing",
        "Role-based access control",
        "Input sanitization",
        "Firewall, fail2ban, DDOS protection",
        "Logging and monitoring",
      ],
      prefix: "We follow industry-standard security practices such as:",
    },
    {
      icon: Baby,
      title: "9. Children's Data",
      color: "pink",
      content: [
        "Our platform is intended only for adults (18+)",
        "We do not knowingly collect children's data",
      ],
    },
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
      pink: "bg-pink-100 text-pink-600",
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white">
      {/* Main Content */}
      <div className="flex-grow py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="bg-gradient-to-r from-green-600 to-green-800 rounded-2xl p-8 md:p-12 shadow-xl mb-8">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center">
                  <ShieldCheck className="w-10 h-10 text-white" />
                </div>
              </div>
              <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4">
                Privacy Policy
              </h1>
              <p className="text-green-100 text-lg mb-2">SFA Group Platform</p>
              <p className="text-green-200 text-sm">
                Last Updated: {new Date().toLocaleDateString("en-GB")}
              </p>
            </div>
          </div>

          {/* Introduction */}
          <div className="bg-white rounded-2xl shadow-lg p-8 mb-8">
            <p className="text-gray-700 text-lg leading-relaxed">
              SFA Group ("we", "our", "us") operates a digital platform for
              Railway staff to manage membership, financial assistance
              contributions, and administrative workflows. Your privacy is
              important to us, and we comply with the{" "}
              <strong>Digital Personal Data Protection Act (DPDPA) 2023</strong>{" "}
              and the <strong>IT Act 2000</strong>.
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
                      <div
                        className={`w-12 h-12 rounded-lg flex items-center justify-center ${getColorClasses(
                          section.color
                        )}`}
                      >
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
                          <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                          <span className="text-gray-700 leading-relaxed">
                            {item}
                          </span>
                        </li>
                      ))}
                    </ul>
                    {section.note && (
                      <div className="mt-4 p-4 bg-blue-50 border-l-4 border-blue-500 rounded-r-lg">
                        <p className="text-sm text-blue-900">
                          <strong>Note:</strong> {section.note}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Grievance Officer Section */}
          <div className="mt-8 bg-gradient-to-r from-blue-600 to-blue-800 rounded-2xl p-8 shadow-xl">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <div className="w-12 h-12 bg-white/20 rounded-full flex items-center justify-center">
                  <UserCog className="w-6 h-6 text-white" />
                </div>
              </div>
              <h2 className="text-2xl font-bold text-white mb-4">
                10. Grievance Officer
              </h2>
              <p className="text-blue-100 mb-6">
                As required under DPDPA 2023:
              </p>

              <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 max-w-md mx-auto">
                <div className="space-y-3 text-left">
                  <div className="flex items-center gap-3">
                    <UserCog className="w-5 h-5 text-blue-200" />
                    <div>
                      <p className="text-blue-200 text-sm">Name</p>
                      <p className="text-white font-semibold">
                        Saurav Kumar Mishra
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Mail className="w-5 h-5 text-blue-200" />
                    <div>
                      <p className="text-blue-200 text-sm">Email</p>
                      <a
                        href="mailto:support@sfa-group.in"
                        className="text-white font-semibold hover:text-blue-100 transition-colors"
                      >
                        support@sfa-group.in
                      </a>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-blue-200" />
                    <div>
                      <p className="text-blue-200 text-sm">Response Time</p>
                      <p className="text-white font-semibold">
                        Within 7 working days
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Compliance Notice */}
          <div className="mt-8 bg-white rounded-2xl shadow-lg p-8">
            <div className="text-center">
              <div className="flex justify-center mb-4">
                <ShieldCheck className="w-12 h-12 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Compliance & Protection
              </h3>
              <p className="text-gray-700 text-lg leading-relaxed max-w-3xl mx-auto">
                This Privacy Policy is compliant with the{" "}
                <strong>
                  Digital Personal Data Protection Act (DPDPA) 2023
                </strong>{" "}
                and the <strong>Information Technology Act 2000</strong>. We are
                committed to protecting your personal data and ensuring
                transparency in how we collect, use, and safeguard your
                information.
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

export default PrivacyPolicy;
