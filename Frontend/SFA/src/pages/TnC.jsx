import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Globe } from "lucide-react";
import { motion } from "framer-motion";

export default function SfaTermsModal({ inline = false }) {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState("en");
  const [accepted, setAccepted] = useState(false);

  const goToForm = () => {
    window.location.href =
      "https://docs.google.com/forms/d/XXXXXXXXXXXXXXX/viewform"; // replace
  };

  const english = (
    <div className="space-y-4">
      <p>
        <b>1️⃣ Mandatory Support & Membership Rules:</b>
        <br />
        If any SFA member faces death, removal from service, dismissal, or any
        serious case requiring assistance, the support contribution decided by
        SFA shall be mandatory for all members.
      </p>

      <p>
        <b>2️⃣ Payment of Support Amount:</b>
        <br />
        If any member fails to pay the mandatory support amount within the
        month, their membership will be terminated immediately and no future
        assistance will be granted.
      </p>

      <p>
        <b>3️⃣ Eligibility for Assistance:</b>
        <br />A member becomes eligible only after contributing for 1 year
        (except death cases).
      </p>

      <p>
        <b>4️⃣ Rejoining (RE-JOIN):</b>
        <br />
        Requests for rejoining will be considered only after 2 years.
      </p>

      <p>
        <b>5️⃣ SICK / ABSENT Status:</b>
        <br />
        Membership under SICK/ABSENT condition is prohibited. No assistance will
        be given.
      </p>

      <p>
        <b>6️⃣ Disputes & Differences:</b>
        <br />
        All disputes will be resolved collectively. Court challenges are not
        allowed.
      </p>

      <p>
        <b>7️⃣ Amendments to Rules:</b>
        <br />
        SFA may modify rules anytime with immediate effect.
      </p>

      <p>
        <b>🔸 Note:</b>
        <br />
        Pay support contribution only to your designated collection member.
      </p>
    </div>
  );

  const hindi = (
    <div className="space-y-4">
      <p>
        <b>1️⃣ SFA अनिवार्य सहयोग एवं सदस्यता नियम:</b>
        <br />
        किसी भी सदस्य को मृत्यु, सेवा से निष्कासन, बर्खास्तगी या किसी गंभीर
        स्थिति में सहायता चाहिए तो निर्धारित सहयोग राशि सभी सदस्यों के लिए
        अनिवार्य है।
      </p>

      <p>
        <b>2️⃣ सहयोग राशि का भुगतान:</b>
        <br />
        महीने में सहयोग राशि न देने पर सदस्यता तुरंत समाप्त कर दी जाएगी।
      </p>

      <p>
        <b>3️⃣ सहायता हेतु पात्रता:</b>
        <br />1 वर्ष सहयोग राशि जमा करने के बाद ही सदस्य सहायता के योग्य होगा
        (DEATH CASE छोड़कर)।
      </p>

      <p>
        <b>4️⃣ पुनः सदस्यता:</b>
        <br />
        RE-JOIN केवल 2 वर्ष बाद ही संभव है।
      </p>

      <p>
        <b>5️⃣ SICK / ABSENT स्थिति:</b>
        <br />
        ऐसी स्थिति में सदस्यता लेना प्रतिबंधित है, सहायता नहीं मिलेगी।
      </p>

      <p>
        <b>6️⃣ विवाद निस्तारण:</b>
        <br />
        सभी विवाद सामूहिक रूप से निस्तारित होंगे, कोर्ट में चुनौती नहीं दी जा
        सकती।
      </p>

      <p>
        <b>7️⃣ नियमों में संशोधन:</b>
        <br />
        नियम समय-समय पर बदले जा सकते हैं और तुरंत प्रभाव से लागू होंगे।
      </p>

      <p>
        <b>🔸 नोट:</b>
        <br />
        SFA ID मिलने के बाद ही संबंधित कलेक्शन मेंबर को राशि दें।
      </p>
    </div>
  );

  return (
    <>
      {/* OPEN BUTTON */}
      {!inline ? (
        <div className="text-center mt-10">
          <Button onClick={() => setOpen(true)}>📄 Read SFA Terms</Button>
        </div>
      ) : (
        <button
          type="button"
          className="text-blue-600 underline text-sm"
          onClick={() => setOpen(true)}
        >
          Read SFA Terms
        </button>
      )}

      {/* MODAL BACKDROP */}
      {open && (
        <div
          className="fixed inset-0 bg-black/60 flex justify-center items-start z-50 p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          {/* MODAL CONTAINER */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-2xl p-6 w-full max-w-2xl max-h-[85vh] overflow-y-auto relative shadow-xl"
          >
            {/* LANGUAGE SELECT */}
            <div className="absolute top-4 right-4">
              <Select value={lang} onValueChange={setLang}>
                <SelectTrigger className="w-32">
                  <Globe className="w-4 h-4 mr-2" />
                  <SelectValue placeholder="Language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="hi">हिन्दी</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* TITLE */}
            <h2 className="text-center text-2xl font-semibold text-blue-900 mb-4">
              {lang === "en"
                ? "SFA Group Rules & Terms"
                : "SFA समूह के नियम व शर्तें"}
            </h2>

            {/* CONTENT */}
            <div className="text-gray-700 mb-6">
              {lang === "en" ? english : hindi}
            </div>

            {/* FOOTER */}
            <div className="text-center space-x-4">
              <Button
                onClick={() => setAccepted(true)}
                className="bg-green-600 hover:bg-green-700"
              >
                {lang === "en" ? "I Have Read" : "मैंने पढ़ लिया"}
              </Button>

              <Button
                disabled={!accepted}
                onClick={goToForm}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300"
              >
                {lang === "en"
                  ? "Accept & Proceed"
                  : "शर्तें स्वीकार करें और आगे बढ़ें"}
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </>
  );
}
