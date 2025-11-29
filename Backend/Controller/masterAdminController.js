const { Zone } = require("../Models/zoneSchema");
const { HQ } = require("../Models/headquarterSchema");
const { Division } = require("../Models/divisionSchema");
const { designation } = require("../Models/designationSchema");

// =======================
// 🔹 ZONE CONTROLLERS
// =======================

// const getZones = async (req, res) => {
//   try {
//     const zones = await Zone.find().sort({ createdAt: -1 });
//     return res.status(200).json({ success: true, zones });
//   } catch (err) {
//     console.error("Error fetching zones:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error fetching zones" });
//   }
// };

// const createZone = async (req, res) => {
//   try {
//     const { name, code, description } = req.body;

//     if (!name)
//       return res
//         .status(400)
//         .json({ success: false, message: "Zone name is required" });

//     const existing = await Zone.findOne({ name });
//     if (existing)
//       return res
//         .status(400)
//         .json({ success: false, message: "Zone already exists" });

//     const zone = new Zone({
//       name,
//       code,
//       description,
//       createdBy: req.user?._id || null,
//     });

//     await zone.save();
//     return res
//       .status(201)
//       .json({ success: true, message: "Zone created successfully", zone });
//   } catch (err) {
//     console.error("Error creating zone:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error creating zone" });
//   }
// };

// const updateZoneName = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { name, code, description } = req.body;

//     const updated = await Zone.findByIdAndUpdate(
//       id,
//       { name, code, description },
//       { new: true, runValidators: true }
//     );
//     if (!updated)
//       return res
//         .status(404)
//         .json({ success: false, message: "Zone not found" });

//     return res.status(200).json({
//       success: true,
//       message: "Zone updated successfully",
//       zone: updated,
//     });
//   } catch (err) {
//     console.error("Error updating zone:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error updating zone" });
//   }
// };

// const updateZoneStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { isActive } = req.body;

//     const updated = await Zone.findByIdAndUpdate(
//       id,
//       { isActive },
//       { new: true }
//     );
//     if (!updated)
//       return res
//         .status(404)
//         .json({ success: false, message: "Zone not found" });

//     return res
//       .status(200)
//       .json({ success: true, message: "Zone status updated", zone: updated });
//   } catch (err) {
//     console.error("Error updating zone status:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error updating zone status" });
//   }
// };

// const deleteZone = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const deleted = await Zone.findByIdAndDelete(id);
//     if (!deleted)
//       return res
//         .status(404)
//         .json({ success: false, message: "Zone not found" });

//     return res
//       .status(200)
//       .json({ success: true, message: "Zone deleted successfully" });
//   } catch (err) {
//     console.error("Error deleting zone:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error deleting zone" });
//   }
// };

// // =======================
// // 🔹 DIVISION CONTROLLERS
// // =======================

// const getDivisions = async (req, res) => {
//   try {
//     const divisions = await Division.find()
//       .populate("zone", "name code")
//       .sort({ createdAt: -1 });
//     return res.status(200).json({ success: true, divisions });
//   } catch (err) {
//     console.error("Error fetching divisions:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error fetching divisions" });
//   }
// };

// const createDivision = async (req, res) => {
//   try {
//     const { name, code, description, zoneId } = req.body;
//     if (!name || !zoneId)
//       return res
//         .status(400)
//         .json({ success: false, message: "Name and Zone are required" });

//     const exists = await Division.findOne({ name, zoneId });
//     if (exists)
//       return res.status(400).json({
//         success: false,
//         message: "Division already exists in this zone",
//       });

//     const division = new Division({
//       name,
//       code,
//       description,
//       zone: zoneId,
//       createdBy: req.user?.id || null,
//     });

//     await division.save();
//     return res.status(201).json({
//       success: true,
//       message: "Division created successfully",
//       division,
//     });
//   } catch (err) {
//     console.error("Error creating division:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error creating division" });
//   }
// };

// const updateDivisionStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { isActive } = req.body;

//     const updated = await Division.findByIdAndUpdate(
//       id,
//       { isActive },
//       { new: true }
//     );
//     if (!updated)
//       return res
//         .status(404)
//         .json({ success: false, message: "Division not found" });

//     return res.status(200).json({
//       success: true,
//       message: "Division status updated",
//       division: updated,
//     });
//   } catch (err) {
//     console.error("Error updating division:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error updating division" });
//   }
// };

// const deleteDivision = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const deleted = await Division.findByIdAndDelete(id);
//     if (!deleted)
//       return res
//         .status(404)
//         .json({ success: false, message: "Division not found" });

//     return res
//       .status(200)
//       .json({ success: true, message: "Division deleted successfully" });
//   } catch (err) {
//     console.error("Error deleting division:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error deleting division" });
//   }
// };

// // =======================
// // 🔹 HQ CONTROLLERS
// // =======================

// const getHqs = async (req, res) => {
//   try {
//     const Hqs = await HQ.find()
//       .populate("division", "name code")
//       .sort({ createdAt: -1 });
//     return res.status(200).json({ success: true, Hqs });
//   } catch (err) {
//     console.error("Error fetching Hqs:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error fetching Hqs" });
//   }
// };

// const createHQ = async (req, res) => {
//   try {
//     const { name, code, description, divisionId } = req.body;

//     if (!name || !divisionId)
//       return res
//         .status(400)
//         .json({ success: false, message: "Name and divisionId are required" });
//     const exists = await HQ.findOne({ name, divisionId });
//     if (exists)
//       return res.status(400).json({
//         success: false,
//         message: "HQ already exists in this divisionId",
//       });
//     const hq = new HQ({
//       name,
//       code,
//       description,
//       division: divisionId,
//       createdBy: req.user?.id || null,
//     });

//     await hq.save();
//     return res
//       .status(201)
//       .json({ success: true, message: "HQ created successfully", hq });
//   } catch (err) {
//     console.error("Error creating hq:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error creating hq" });
//   }
// };

// const updateHQDetails = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { name, code, description, division } = req.body;

//     const hq = await HQ.findById(id);
//     if (!hq)
//       return res.status(404).json({ success: false, message: "HQ not found" });

//     if (division) {
//       const exists = await Division.findById(division);
//       if (!exists)
//         return res
//           .status(404)
//           .json({ success: false, message: "Division not found" });
//       hq.division = division;
//     }

//     if (name) hq.name = name;
//     if (code) hq.code = code;
//     if (description) hq.description = description;

//     await hq.save();
//     return res
//       .status(200)
//       .json({ success: true, message: "HQ updated successfully", hq });
//   } catch (err) {
//     console.error("Error updating hq:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error updating hq" });
//   }
// };

// const updateHQStatus = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const { isActive } = req.body;

//     const updated = await HQ.findByIdAndUpdate(id, { isActive }, { new: true });
//     if (!updated)
//       return res.status(404).json({ success: false, message: "HQ not found" });

//     return res
//       .status(200)
//       .json({ success: true, message: "HQ status updated", hq: updated });
//   } catch (err) {
//     console.error("Error updating hq status:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error updating hq status" });
//   }
// };

// const deleteHQ = async (req, res) => {
//   try {
//     const { id } = req.params;
//     const deleted = await HQ.findByIdAndDelete(id);
//     if (!deleted)
//       return res.status(404).json({ success: false, message: "HQ not found" });

//     return res
//       .status(200)
//       .json({ success: true, message: "HQ deleted successfully" });
//   } catch (err) {
//     console.error("Error deleting hq:", err);
//     return res
//       .status(500)
//       .json({ success: false, message: "Error deleting hq" });
//   }
// };

// // =======================
// // 🔹 EXPORTS
// // =======================

// module.exports = {
//   getZones,
//   createZone,
//   updateZoneName,
//   updateZoneStatus,
//   deleteZone,
//   getDivisions,
//   createDivision,
//   updateDivisionStatus,
//   deleteDivision,
//   getHqs,
//   createHQ,
//   updateHQDetails,
//   updateHQStatus,
//   deleteHQ,
// };
