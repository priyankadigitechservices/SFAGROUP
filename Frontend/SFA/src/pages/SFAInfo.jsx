import React from "react";
import { loadStripe } from "@stripe/stripe-js";

import axiosInstance from "@/services/api/api";
import { useSelector } from "react-redux";

const stripePromise = loadStripe(
  "pk_test_51PuZ2q07Zyu489HelrpSclg5EJWYfTsEoaio3eD9jSEndTStRFeul2KqYcKIEwrXOK05RTXBZtsghv2rVVO6EVt200QgsCL85n"
);

const SFAInfo = () => {
  const user = useSelector((state) => state.user.user);
  const handleCheckout = async (member) => {
    const stripe = await stripePromise;
console.log(member.id, member.name, member.hq, member.cmsId, member.designation);
    try {
      const response = await axiosInstance.post("/create-checkout-session", {
        userId: user._id, 
        sfaId: member.id,
        name: member.name,
        hq: member.hq,
        cmsId: member.cmsId,
        designation: member.designation,
        amount: member.amount, // Assuming ₹30 per member
      });

      const session = response.data;

      const result = await stripe.redirectToCheckout({
        sessionId: session.id,
      });

      if (result.error) {
        console.error(result.error.message);
      }
    } catch (error) {
      console.error("Checkout error:", error);
    }
  };

  const members = [
    {
      id: "SFA001",
      name: "राहुल शर्मा",
      hq: "NDLS",
      cmsId: "NDLS123",
      designation: "LOCO PILOT",
      amount: 30
    },
    {
      id: "SFA002",
      name: "सुमित वर्मा",
      hq: "BSB",
      cmsId: "BSB456",
      designation: "GUARD",
      amount: 30
    },
    {
      id: "SFA003",
      name: "नीलम यादव",
      hq: "ALD",
      cmsId: "ALD789",
      designation: "TC",
      amount: 30
    },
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
              <th className="border border-gray-300 px-4 py-2 text-left">
                SFA ID
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                NAME
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">HQ</th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                CMS ID
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                DESIGNATION
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                Amount to be Paid
              </th>
              <th className="border border-gray-300 px-4 py-2 text-left">
                Payment Status
              </th>
            </tr>
          </thead>
          <tbody>
            {members.map((member) => (
              <tr key={member.id}>
                <td className="border border-gray-300 px-4 py-2">
                  {member.id}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {member.name}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {member.hq}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {member.cmsId}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {member.designation}
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {member.amount} ₹
                </td>
                <td className="border border-gray-300 px-4 py-2">
                  {" "}
                  <button
                    className="border border-amber-400 bg-green-800 hover:bg-green-700 cursor-pointer text-xs p-2 rounded-2xl text-white"
                    onClick={() => handleCheckout(member)}
                  >
                    Pay Now
                  </button>{" "}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default SFAInfo;
