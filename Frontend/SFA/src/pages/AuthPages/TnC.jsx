import React, { useState } from "react";
import { X, Globe, CheckCircle } from "lucide-react";

export default function TnC({
  inline = false,
  onAccept,
  isOpen: propsOpen,
  onOpenChange,
}) {
  const [internalOpen, setInternalOpen] = useState(false);

  // Use props if provided, otherwise use internal state
  const isOpen = propsOpen !== undefined ? propsOpen : internalOpen;
  const setIsOpen = (value) => {
    if (onOpenChange) onOpenChange(value);
    setInternalOpen(value);
  };

  const [lang, setLang] = useState("en");
  const [hasRead, setHasRead] = useState(false);

  const handleAccept = () => {
    if (onAccept) {
      onAccept(true); // Notify parent that terms were accepted
    }
    setIsOpen(false);
  };

  const english = (
    <div className="space-y-4 text-gray-700">
      <p>
        <b className="text-blue-900">1️⃣ Mandatory Support & Membership Rules:</b>
        <br />
        If any SFA member faces death, removal from service, dismissal, or any
        serious case requiring assistance, the support contribution decided by
        SFA shall be mandatory for all members.
      </p>

      <p>
        <b className="text-blue-900">2️⃣ Payment of Support Amount:</b>
        <br />
        If any member fails to pay the mandatory support amount within the
        month, their membership will be terminated immediately and no future
        assistance will be granted.
      </p>

      <p>
        <b className="text-blue-900">3️⃣ Eligibility for Assistance:</b>
        <br />A member becomes eligible only after contributing for 1 year
        (except death cases).
      </p>

      <p>
        <b className="text-blue-900">4️⃣ Rejoining (RE-JOIN):</b>
        <br />
        Requests for rejoining will be considered only after 2 years.
      </p>

      <p>
        <b className="text-blue-900">5️⃣ SICK / ABSENT Status:</b>
        <br />
        Membership under SICK/ABSENT condition is prohibited. No assistance will
        be given.
      </p>

      <p>
        <b className="text-blue-900">6️⃣ Disputes & Differences:</b>
        <br />
        All disputes will be resolved collectively. Court challenges are not
        allowed.
      </p>

      <p>
        <b className="text-blue-900">7️⃣ Amendments to Rules:</b>
        <br />
        SFA may modify rules anytime with immediate effect.
      </p>

      <p className="bg-amber-50 p-3 rounded-lg border-l-4 border-amber-500">
        <b className="text-amber-900">🔸 Note:</b>
        <br />
        <span className="text-amber-800">
          Pay support contribution only to your designated collection member.
        </span>
      </p>
    </div>
  );

  const hindi = (
    <div className="space-y-4 text-gray-700">
      <p>
        <b className="text-blue-900">1️⃣ SFA अनिवार्य सहयोग एवं सदस्यता नियम:</b>
        <br />
        किसी भी सदस्य को मृत्यु, सेवा से निष्कासन, बर्खास्तगी या किसी गंभीर
        स्थिति में सहायता चाहिए तो निर्धारित सहयोग राशि सभी सदस्यों के लिए
        अनिवार्य है।
      </p>

      <p>
        <b className="text-blue-900">2️⃣ सहयोग राशि का भुगतान:</b>
        <br />
        महीने में सहयोग राशि न देने पर सदस्यता तुरंत समाप्त कर दी जाएगी।
      </p>

      <p>
        <b className="text-blue-900">3️⃣ सहायता हेतु पात्रता:</b>
        <br />1 वर्ष सहयोग राशि जमा करने के बाद ही सदस्य सहायता के योग्य होगा
        (DEATH CASE छोड़कर)।
      </p>

      <p>
        <b className="text-blue-900">4️⃣ पुनः सदस्यता:</b>
        <br />
        RE-JOIN केवल 2 वर्ष बाद ही संभव है।
      </p>

      <p>
        <b className="text-blue-900">5️⃣ SICK / ABSENT स्थिति:</b>
        <br />
        ऐसी स्थिति में सदस्यता लेना प्रतिबंधित है, सहायता नहीं मिलेगी।
      </p>

      <p>
        <b className="text-blue-900">6️⃣ विवाद निस्तारण:</b>
        <br />
        सभी विवाद सामूहिक रूप से निस्तारित होंगे, कोर्ट में चुनौती नहीं दी जा
        सकती।
      </p>

      <p>
        <b className="text-blue-900">7️⃣ नियमों में संशोधन:</b>
        <br />
        नियम समय-समय पर बदले जा सकते हैं और तुरंत प्रभाव से लागू होंगे।
      </p>

      <p className="bg-amber-50 p-3 rounded-lg border-l-4 border-amber-500">
        <b className="text-amber-900">🔸 नोट:</b>
        <br />
        <span className="text-amber-800">
          SFA ID मिलने के बाद ही संबंधित कलेक्शन मेंबर को राशि दें।
        </span>
      </p>
    </div>
  );

  return (
    <>
      {/* OPEN BUTTON */}
      {inline ? (
        <button
          type="button"
          className="text-blue-600 hover:text-blue-800 underline text-sm font-medium transition-colors"
          onClick={() => setIsOpen(true)}
        >
          Read Terms
        </button>
      ) : (
        <div className="text-center mt-10">
          <button
            type="button"
            onClick={() => setIsOpen(true)}
            className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors shadow-md"
          >
            📄 Read SFA Terms
          </button>
        </div>
      )}

      {/* MODAL BACKDROP */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex justify-center items-center z-50 p-4 animate-fadeIn"
          onClick={(e) => {
            e.stopPropagation(); // Prevent bubbling to parent div in register.jsx
            if (e.target === e.currentTarget) setIsOpen(false);
          }}
        >
          {/* MODAL CONTAINER */}
          <div 
            className="bg-white rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden shadow-2xl animate-slideUp"
            onClick={(e) => e.stopPropagation()} // Prevent bubbling from container
          >
            {/* HEADER */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 p-6 relative">
              {/* Close Button */}
              <button
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 p-2 bg-white/20 hover:bg-white/30 rounded-full transition-colors"
                aria-label="Close"
              >
                <X className="w-5 h-5 text-white" />
              </button>

              {/* Language Toggle */}
              <div className="absolute top-4 left-4">
                <button
                  onClick={() => setLang(lang === "en" ? "hi" : "en")}
                  className="flex items-center gap-2 px-3 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-white text-sm font-medium"
                >
                  <Globe className="w-4 h-4" />
                  <span>{lang === "en" ? "हिन्दी" : "English"}</span>
                </button>
              </div>

              {/* TITLE */}
              <h2 className="text-center text-2xl md:text-3xl font-bold text-white mt-8">
                {lang === "en"
                  ? "SFA Group Rules & Terms"
                  : "SFA समूह के नियम व शर्तें"}
              </h2>
              <p className="text-center text-blue-100 mt-2 text-sm">
                {lang === "en"
                  ? "Please read carefully before proceeding"
                  : "आगे बढ़ने से पहले कृपया ध्यान से पढ़ें"}
              </p>
            </div>

            {/* CONTENT - Scrollable */}
            <div className="p-6 overflow-y-auto max-h-[50vh]">
              {lang === "en" ? english : hindi}
            </div>

            {/* FOOTER - Fixed at bottom */}
            <div className="border-t border-gray-200 p-6 bg-gray-50">
              {/* I Have Read Checkbox */}
              <div className="flex items-center gap-3 mb-4">
                <input
                  type="checkbox"
                  id="hasReadTerms"
                  checked={hasRead}
                  onChange={(e) => setHasRead(e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 cursor-pointer"
                />
                <label
                  htmlFor="hasReadTerms"
                  className="text-sm text-gray-700 cursor-pointer select-none"
                >
                  {lang === "en"
                    ? "I have read and understood all the terms and conditions"
                    : "मैंने सभी नियम और शर्तें पढ़ ली हैं और समझ ली हैं"}
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => setOpen(false)}
                  className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-100 transition-colors font-medium"
                >
                  {lang === "en" ? "Cancel" : "रद्द करें"}
                </button>

                <button
                  disabled={!hasRead}
                  onClick={handleAccept}
                  className={`px-6 py-3 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
                    hasRead
                      ? "bg-green-600 hover:bg-green-700 text-white shadow-md hover:shadow-lg"
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  <CheckCircle className="w-5 h-5" />
                  {lang === "en"
                    ? "Accept & Proceed"
                    : "स्वीकार करें और आगे बढ़ें"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes fadeIn {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }

        @keyframes slideUp {
          from {
            transform: translateY(20px);
            opacity: 0;
          }
          to {
            transform: translateY(0);
            opacity: 1;
          }
        }

        .animate-fadeIn {
          animation: fadeIn 0.2s ease-out;
        }

        .animate-slideUp {
          animation: slideUp 0.3s ease-out;
        }
      `}</style>
    </>
  );
}
