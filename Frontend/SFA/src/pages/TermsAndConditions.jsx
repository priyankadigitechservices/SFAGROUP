import React from "react";
import { useLanguage } from '../contexts/LanguageContext';
import { Globe, CheckCircle, AlertCircle } from 'lucide-react';
import DeveloperFooter from '../components/DeveloperFooter';

const TermsAndConditions = () => {
  const { language, toggleLanguage, t } = useLanguage();

  const terms = {
    en: [
      "SFA Group is a fully volunteer-based initiative operated on WhatsApp and relies on minimum contribution amounts by respected members. Only those going through financial hardship are eligible to receive funds.",
      "You can join the SFA Group through WhatsApp links or the New Join Google Request Form shared periodically.",
      "After joining, it is mandatory to provide your name, designation, HQ, CMS ID, blood group, etc., failing which may lead to removal without notice.",
      "SFA GROUP (SFA1 & SFA2) will remain in Admin-only mode. It will be temporarily opened to all participants when needed. No objections are permitted.",
      "In case of disputes, court involvement is not allowed; decisions made by majority vote will be final.",
      "SFA operates through HQ-wise working bodies for streamlined operations.",
      "Only the working body can add new members and manage collection and disbursement of assistance funds.",
      "When assistance is needed, members will be informed on SFA1 & SFA2, and the amount must be sent to the specified account before the deadline.",
      "Any misconduct, threat, or disrespectful act can result in removal without notice.",
      "Spreading rumors or misinformation about SFA Group among staff is strictly prohibited and can lead to removal.",
      "Members cannot ask for the return of any contribution made.",
      "Rules may be partially updated as needed for smooth functioning.",
      "Those receiving support must remain associated and continue helping other members.",
      "Posting abusive, religious, caste-related, private, promotional, obscene, or celebratory content (like good morning/festival wishes) is strictly prohibited.",
      "Eligibility for financial assistance is determined by advisory board review and final approval by founders. No questions shall be raised on their decision.",
      "Members in need of blood can receive donations from willing fellow members."
    ],
    hi: [
      "SFA Group पूर्णतया व्हाट्सएप पर संचालित एक स्वयंसेवी संस्था है जोकि सम्मानित सदस्यों द्वारा अल्पतम सहयोग धनराशि के सहयोग पर निर्भर है। यह धनराशि केवल वही सदस्य प्राप्त करेंगे जो आर्थिक तंगी में होंगे।",
      "SFA Group को समय-समय पर भेजे गए व्हाट्सएप लिंक एवं new join google Request form के द्वारा ज्वाइन किया जा सकता है।",
      "जॉइनिंग के पश्चात नाम, पद, मुख्यालय, सीएमएस आईडी, ब्लड ग्रुप आदि बताना अनिवार्य है। न देने पर बिना सूचना निष्कासन संभव है।",
      "SFA GROUP (SFA1 & SFA2) केवल Admin मोड पर रहेगा। आवश्यकता पड़ने पर All Participants मोड पर किया जाएगा। किसी प्रकार की आपत्ति मान्य नहीं होगी।",
      "कोई विवाद न्यायालय में नहीं जाएगा; बहुमत का निर्णय अंतिम होगा।",
      "SFA GROUP की कार्यप्रणाली मुख्यालय-वाइज वर्किंग बॉडी के माध्यम से संचालित होती है।",
      "नए सदस्य जोड़ने, सहयोग राशि कलेक्शन व प्रार्थना पत्र मुख्यालय-वाइज वर्किंग बॉडी द्वारा होंगे।",
      "सहयोग राशि एकत्रित करने की सूचना SFA1 & SFA2 में दी जाएगी। राशि तय तारीख तक संबंधित अकाउंट में जमा करनी होगी।",
      "दुर्व्यवहार या धमकी पर संस्थापक सदस्य को बिना सूचना निष्कासित कर सकते हैं।",
      "एसएफए ग्रुप के बारे में अफवाह फैलाना निषिद्ध है।",
      "कोई सदस्य दी गई सहयोग राशि को वापस नहीं मांग सकता।",
      "संचालन में सुगमता हेतु नियमों में आंशिक परिवर्तन होते रहेंगे।",
      "सहायता प्राप्त सदस्य का कर्तव्य है कि वह ग्रुप से जुड़ा रहे और सहयोग करता रहे।",
      "गाली/धर्म/जाति/प्रचार/प्राइवेट बातें/अश्लील सामग्री/बधाइयों का पोस्ट सख्त मना है।",
      "सहयोग राशि का अंतिम निर्णय संस्थापक का होगा, उस पर प्रश्न नहीं उठाया जा सकता।",
      "रक्त की आवश्यकता पर इच्छुक सदस्य रक्तदान कर सकते हैं।"
    ]
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-b from-gray-50 to-white">
      {/* Main Content */}
      <div className="flex-grow py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          {/* Header Card */}
          <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-t-2xl p-8 shadow-xl">
            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
              <div className="text-center sm:text-left">
                <h1 className="text-3xl sm:text-4xl font-bold text-white mb-2">
                  {language === 'en' ? '💥 SFA Group Terms & Conditions 💥' : '💥 SFA Group की आवश्यक शर्तें 💥'}
                </h1>
                <p className="text-blue-100 text-sm sm:text-base">
                  {language === 'en' 
                    ? 'All members must follow the terms and conditions listed below' 
                    : 'सभी सदस्यों को निम्नलिखित शर्तों का पालन करना अनिवार्य है'}
                </p>
              </div>
              
              {/* Language Toggle */}
              <button
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg transition-all text-white font-medium"
              >
                <Globe className="w-5 h-5" />
                <span>{language === 'en' ? 'हिंदी' : 'English'}</span>
              </button>
            </div>
          </div>

          {/* Terms Content */}
          <div className="bg-white rounded-b-2xl shadow-xl p-8 md:p-12">
            <ol className="space-y-6">
              {terms[language].map((term, index) => (
                <li 
                  key={index} 
                  className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg hover:bg-blue-50 transition-colors group"
                >
                  <div className="flex-shrink-0 mt-1">
                    <div className="w-8 h-8 bg-blue-600 group-hover:bg-blue-700 text-white rounded-full flex items-center justify-center font-bold text-sm transition-colors">
                      {index + 1}
                    </div>
                  </div>
                  <p className="text-gray-800 text-base sm:text-lg leading-relaxed flex-1">
                    {term}
                  </p>
                </li>
              ))}
            </ol>

            {/* Important Note */}
            <div className="mt-8 p-6 bg-red-50 border-l-4 border-red-500 rounded-r-lg">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-6 h-6 text-red-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold text-red-900 mb-1">
                    {language === 'en' ? 'IMPORTANT NOTE' : 'महत्वपूर्ण सूचना'}
                  </p>
                  <p className="text-red-800">
                    {language === 'en'
                      ? 'All members must adhere to the above Terms & Conditions. Failure to comply may result in removal from the group.'
                      : 'उपर्युक्त T&C का सभी सदस्यों को पालन करना अनिवार्य है। पालन न करने पर ग्रुप से निष्कासन संभव है।'}
                  </p>
                </div>
              </div>
            </div>

            {/* Acceptance Confirmation */}
            <div className="mt-6 p-6 bg-green-50 border-l-4 border-green-500 rounded-r-lg">
              <div className="flex items-start gap-3">
                <CheckCircle className="w-6 h-6 text-green-600 flex-shrink-0 mt-0.5" />
                <p className="text-green-800 text-sm">
                  {language === 'en'
                    ? 'By joining SFA Group, you automatically accept and agree to follow all the terms and conditions mentioned above.'
                    : 'SFA Group में शामिल होकर, आप स्वचालित रूप से उपरोक्त सभी नियमों और शर्तों को स्वीकार करते हैं और उनका पालन करने के लिए सहमत होते हैं।'}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Developer Footer */}
      <DeveloperFooter />
    </div>
  );
};

export default TermsAndConditions;
