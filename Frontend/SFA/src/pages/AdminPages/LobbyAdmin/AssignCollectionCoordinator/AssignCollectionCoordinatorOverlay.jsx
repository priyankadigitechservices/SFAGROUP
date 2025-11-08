import React, { useState } from "react";
import { useCollectionCoordinator } from "@/hook/collectionCoordinatorHook";

export default function AssignCollectionCoordinatorOverlay({
  show,
  onHide,
  onSuccess,
}) {
  const { assignCoordinator } = useCollectionCoordinator();
  const [selectedMember, setSelectedMember] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      await assignCoordinator(selectedMember);
      onSuccess();
      onHide();
    } catch (err) {
      setError("Failed to assign Collection Coordinator. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!show) return null;

  return (
    <div className="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
        <h2 className="text-xl font-semibold mb-4">
          Assign Collection Coordinator
        </h2>
        <form onSubmit={handleSubmit}>
          <div className="mb-4">
            <label
              htmlFor="memberSelect"
              className="block text-sm font-medium text-gray-700"
            >
              Select Member
            </label>
            <select
              id="memberSelect"
              value={selectedMember}
              onChange={(e) => setSelectedMember(e.target.value)}
              className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
              required
            >
              <option value="">Select a member</option>
              {/* Map through members fetched from the API */}
            </select>
          </div>
          {error && <div className="text-red-500 text-sm mb-4">{error}</div>}
          <div className="flex justify-end space-x-2">
            <button
              type="button"
              onClick={onHide}
              className="px-4 py-2 bg-gray-300 text-gray-700 rounded-md hover:bg-gray-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className={`px-4 py-2 text-white rounded-md ${
                loading ? "bg-blue-300" : "bg-blue-600 hover:bg-blue-700"
              }`}
            >
              {loading ? "Assigning..." : "Assign"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
