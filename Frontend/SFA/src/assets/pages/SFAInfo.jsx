import React from "react";

const SFAInfo = () => {
  const members = [
    { id: "SFA001", name: "राहुल शर्मा", hq: "NDLS", cmsId: "NDLS123", designation: "LOCO PILOT" },
    { id: "SFA002", name: "सुमित वर्मा", hq: "BSB", cmsId: "BSB456", designation: "GUARD" },
    { id: "SFA003", name: "नीलम यादव", hq: "ALD", cmsId: "ALD789", designation: "TC" },
  ];

  return (
    
      <div className=" md:w-full mx-auto bg-white shadow-md rounded-lg p-6">
        <h2 className="text-2xl font-semibold text-gray-800 mb-2">
          SFA सहायता राशि संकलन सूचना
        </h2>
        <p className="text-gray-700 mb-1">
          निम्नलिखित सदस्यों के लिए सहायता राशि संकलित की जा रही है।
        </p>
        <p className="text-gray-900 font-semibold mb-4">
          प्रति सदस्य सहायता राशि - ₹30
        </p>

        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-300">
            <thead className="bg-gray-200">
              <tr>
                <th className="border border-gray-300 px-4 py-2 text-left">SFA ID</th>
                <th className="border border-gray-300 px-4 py-2 text-left">NAME</th>
                <th className="border border-gray-300 px-4 py-2 text-left">HQ</th>
                <th className="border border-gray-300 px-4 py-2 text-left">CMS ID</th>
                <th className="border border-gray-300 px-4 py-2 text-left">DESIGNATION</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id}>
                  <td className="border border-gray-300 px-4 py-2">{member.id}</td>
                  <td className="border border-gray-300 px-4 py-2">{member.name}</td>
                  <td className="border border-gray-300 px-4 py-2">{member.hq}</td>
                  <td className="border border-gray-300 px-4 py-2">{member.cmsId}</td>
                  <td className="border border-gray-300 px-4 py-2">{member.designation}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
   
  );
};

export default SFAInfo;
