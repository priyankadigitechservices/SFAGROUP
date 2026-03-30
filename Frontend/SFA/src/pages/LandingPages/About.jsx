import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import DeveloperFooter from "../../components/DeveloperFooter";
import {
  Users,
  Target,
  Eye,
  Heart,
  Shield,
  Lightbulb,
  CheckCircle,
  Calendar,
} from "lucide-react";

const AboutPage = () => {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white">
      {/* Hero Section */}
      <section className="bg-gradient-to-r from-blue-600 to-blue-800 text-white py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-5xl md:text-6xl font-bold mb-6">
            {t("aboutPageTitle")}
          </h1>
          <div className="flex items-center justify-center gap-2 text-blue-100">
            <Calendar className="w-5 h-5" />
            <p className="text-xl">{t("foundingYear")}</p>
          </div>
        </div>
      </section>

      {/* Our Story Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold text-gray-900 mb-6">
                {t("ourStory")}
              </h2>
              <p className="text-lg text-gray-600 leading-relaxed mb-8">
                {t("ourStoryDesc")}
              </p>

              {/* Stats */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-blue-50 p-6 rounded-xl">
                  <div className="text-3xl font-bold text-blue-600 mb-2">
                    2+
                  </div>
                  <div className="text-sm text-gray-600">Years of Service</div>
                </div>
                <div className="bg-green-50 p-6 rounded-xl">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    3K+
                  </div>
                  <div className="text-sm text-gray-600">Active Members</div>
                </div>
              </div>
            </div>

            <div className="relative">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 rounded-2xl p-8 h-96 flex items-center justify-center">
                <Users className="w-32 h-32 text-blue-600" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8">
            {/* Mission */}
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6">
                <Target className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                {t("ourMission")}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t("ourMissionDesc")}
              </p>
            </div>

            {/* Vision */}
            <div className="bg-white p-8 rounded-2xl shadow-lg">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mb-6">
                <Eye className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                {t("ourVision")}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {t("ourVisionDesc")}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Leadership Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-4">
            {t("leadership")}
          </h2>
          <p className="text-center text-gray-600 mb-16 max-w-2xl mx-auto">
            Meet the dedicated individuals who founded and lead SFA Workspace with
            passion and commitment.
          </p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Team Member 1 - Founder */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              {/* Round Image */}
              <div className="relative inline-block mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
                  <img
                    src="DambarSingh.jpg"
                    alt="Founder"
                    className="w-full h-full object-cover bg-gradient-to-br from-blue-400 to-blue-600"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-md">
                  {t("founder")}
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                Mr. Dambar Singh
              </h3>
              <p className="text-blue-600 font-medium text-sm mb-4">
                LP/TKD/DLI/NR
              </p>
              <div className="h-1 w-16 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full mx-auto"></div>
            </div>

            {/* Team Member 2 - Founder */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              {/* Round Image */}
              <div className="relative inline-block mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
                  <img
                    src="Kamlesh.jpg"
                    alt="Founder"
                    className="w-full h-full object-cover bg-gradient-to-br from-blue-400 to-blue-600"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-md">
                  {t("founder")}
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                Mr. Kamlesh Kumar
              </h3>
              <p className="text-blue-600 font-medium text-sm mb-4">LPG, SSB</p>
              <div className="h-1 w-16 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full mx-auto"></div>
            </div>

            {/* Team Member 3 */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              {/* Round Image */}
              <div className="relative inline-block mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-blue-500 shadow-lg">
                  <img
                    src="Shahid.jpg"
                    alt="Team Member"
                    className="w-full h-full object-cover bg-gradient-to-br from-blue-400 to-blue-600"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white px-3 py-1 rounded-full text-xs font-semibold shadow-md">
                  {t("founder")}
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                Mr. Shahid Hussain
              </h3>
              <p className="text-blue-600 font-medium text-sm mb-4">LPG, TKD</p>
              <div className="h-1 w-16 bg-gradient-to-r from-blue-600 to-blue-400 rounded-full mx-auto"></div>
            </div>

            {/* Team Member 4 */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              {/* Round Image */}
              <div className="relative inline-block mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-orange-500 shadow-lg">
                  <img
                    src="Jitender.jpg"
                    alt="Team Member"
                    className="w-full h-full object-cover bg-gradient-to-br from-orange-400 to-orange-600"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold pxadow-md w-full">
                  {t("cofounder")}
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                Mr. Jitender Kumar
              </h3>
              <p className="text-orange-600 font-medium text-sm mb-4">
                LPG, SSB
              </p>
              <div className="h-1 w-16 bg-gradient-to-r from-orange-600 to-orange-400 rounded-full mx-auto"></div>
            </div>

            {/* Team Member 5 */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              {/* Round Image */}
              <div className="relative inline-block mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-orange-500 shadow-lg">
                  <img
                    src="pramod.jpg"
                    alt="Team Member"
                    className="w-full h-full object-cover bg-gradient-to-br from-orange-400 to-orange-600"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold pxadow-md w-full">
                  {t("cofounder")}
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                Mr. Pramod Kumar
              </h3>
              <p className="text-orange-600 font-medium text-sm mb-4">
                LPP, DLI
              </p>
              <div className="h-1 w-16 bg-gradient-to-r from-orange-600 to-orange-400 rounded-full mx-auto"></div>
            </div>

            {/* Team Member 6 */}
            <div className="bg-white rounded-2xl shadow-lg p-8 text-center transform hover:scale-105 transition-all duration-300 hover:shadow-2xl">
              {/* Round Image */}
              <div className="relative inline-block mb-6">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-orange-500 shadow-lg">
                  <img
                    src="meena.jpg"
                    alt="Team Member"
                    className="w-full h-full object-cover bg-gradient-to-br from-orange-400 to-orange-600"
                  />
                </div>
                {/* Badge */}
                <div className="absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white px-3 py-1 rounded-full text-xs font-semibold pxadow-md w-full">
                  {t("cofounder")}
                </div>
              </div>

              {/* Content */}
              <h3 className="text-xl font-bold text-gray-900 mb-1">
                Mr. R K Meena
              </h3>
              <p className="text-orange-600 font-medium text-sm mb-4">
                LPG, TKD
              </p>
              <div className="h-1 w-16 bg-gradient-to-r from-orange-600 to-orange-400 rounded-full mx-auto"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-blue-50 to-white">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl font-bold text-center text-gray-900 mb-16">
            {t("ourValues")}
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Unity */}
            <div className="bg-white p-6 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Users className="w-8 h-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t("value1Title")}
              </h3>
              <p className="text-gray-600 text-sm">{t("value1Desc")}</p>
            </div>

            {/* Transparency */}
            <div className="bg-white p-6 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Eye className="w-8 h-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t("value2Title")}
              </h3>
              <p className="text-gray-600 text-sm">{t("value2Desc")}</p>
            </div>

            {/* Compassion */}
            <div className="bg-white p-6 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Heart className="w-8 h-8 text-red-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t("value3Title")}
              </h3>
              <p className="text-gray-600 text-sm">{t("value3Desc")}</p>
            </div>

            {/* Trust */}
            <div className="bg-white p-6 rounded-xl shadow-lg text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <Shield className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-3">
                {t("value4Title")}
              </h3>
              <p className="text-gray-600 text-sm">{t("value4Desc")}</p>
            </div>
          </div>
        </div>
      </section>

      {/* Terms & Conditions */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl shadow-xl p-8 md:p-12">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
                <Lightbulb className="w-6 h-6 text-amber-600" />
              </div>
              <h2 className="text-3xl font-bold text-gray-900">
                {t("termsConditions")}
              </h2>
            </div>

            <div className="space-y-4">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                <div
                  key={num}
                  className="flex items-start gap-3 p-4 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors"
                >
                  <CheckCircle className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />
                  <p className="text-gray-700 leading-relaxed">
                    {t(`term${num}`)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 p-6 bg-amber-50 border-l-4 border-amber-500 rounded-r-lg">
              <p className="text-sm text-amber-900">
                <strong>Note:</strong> By joining SFA Group, you acknowledge and
                accept these terms and conditions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-blue-800 text-white">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl font-bold mb-6">
            Ready to Join Our Community?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Become part of a supportive network of railway employees helping
            each other.
          </p>
          <button className="px-8 py-4 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors font-semibold text-lg shadow-lg">
            {t("getStarted")}
          </button>
        </div>
      </section>

      {/* Developer Footer */}
      <DeveloperFooter />
    </div>
  );
};

export default AboutPage;
