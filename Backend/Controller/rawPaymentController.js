const { RawPaymentRecord } = require("../Models/rawPaymentRecordSchema");

exports.getRawPaymentRecords = async (req, res) => {
  try {
    const { monthField, search } = req.query;

    let query = {};
    if (monthField) {
      query.monthField = monthField;
    }
    
    // Basic search filtering
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: "i" } },
        { sfaId: { $regex: search, $options: "i" } },
        { lobby: { $regex: search, $options: "i" } }
      ];
    }

    const records = await RawPaymentRecord.find(query)
      .sort({ createdAt: 1 })
      .limit(5000); // Usually ~3000-4000 records

    res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });

  } catch (error) {
    console.error("Error fetching raw payment records:", error);
    res.status(500).json({
      success: false,
      message: "Server error",
      error: error.message
    });
  }
};

exports.getAvailableMonths = async (req, res) => {
  try {
    const months = await RawPaymentRecord.distinct("monthField");
    res.status(200).json({
      success: true,
      data: months
    });
  } catch (error) {
    console.error("Error fetching distinct months:", error);
    res.status(500).json({
      success: false,
      message: "Server error"
    });
  }
};
