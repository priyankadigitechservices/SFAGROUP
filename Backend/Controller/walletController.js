const mongoose = require("mongoose");
const {
  WalletTransaction,
  MemberWallet,
  CoordinatorWallet,
  HQTransferSettlement,
  ManualPaymentProof,
} = require("../Models/walletSchema");
const { MemberAssignment } = require("../Models/memberSchema");
const { User } = require("../Models/userSchema");
const { MemberContribution } = require("../Models/memberContributionSchema");
const { uploadToCloudinary } = require("../utils/cloudinaryUpload");

// ─────────────────────────────────────────────────────────────
// HELPER: get-or-create wallets
// ─────────────────────────────────────────────────────────────
async function ensureMemberWallet(memberId, coordinatorId, session = null) {
  let wallet = await MemberWallet.findOne({ memberId }).session(session);
  if (!wallet) {
    const [newWallet] = await MemberWallet.create([{ memberId, coordinatorId, balance: 0 }], { session });
    wallet = newWallet;
  }
  return wallet;
}

async function ensureCoordinatorWallet(coordinatorId, hqId, session = null) {
  let wallet = await CoordinatorWallet.findOne({ coordinatorId }).session(session);
  if (!wallet) {
    const [newWallet] = await CoordinatorWallet.create([{ coordinatorId, hqId, balance: 0 }], { session });
    wallet = newWallet;
  }
  return wallet;
}

// ─────────────────────────────────────────────────────────────
// HELPER: atomic balance updater with session
// ─────────────────────────────────────────────────────────────
async function creditMemberWallet(memberId, amount, session = null) {
  return MemberWallet.findOneAndUpdate(
    { memberId },
    {
      $inc: { balance: amount, totalDeposited: amount },
      $set: { lastTransactionAt: new Date() },
    },
    { new: true, session }
  );
}

async function debitMemberWallet(memberId, amount, session = null) {
  return MemberWallet.findOneAndUpdate(
    { memberId },
    {
      $inc: { balance: -amount, totalDeducted: amount },
      $set: { lastTransactionAt: new Date() },
    },
    { new: true, session }
  );
}

async function creditCoordinatorWallet(coordinatorId, amount, session = null) {
  return CoordinatorWallet.findOneAndUpdate(
    { coordinatorId },
    {
      $inc: { balance: amount, totalCollected: amount },
      $set: { lastTransactionAt: new Date() },
    },
    { new: true, session }
  );
}

async function debitCoordinatorWallet(coordinatorId, amount) {
  return CoordinatorWallet.findOneAndUpdate(
    { coordinatorId },
    {
      $inc: { balance: -amount },
      $set: { lastTransactionAt: new Date() },
    },
    { new: true }
  );
}

// ════════════════════════════════════════════════════════════
// ① DEPOSIT — Coordinator records deposit for a member
//    POST /api/wallet/deposit
// ════════════════════════════════════════════════════════════
exports.recordDeposit = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { memberId, amount, modeOfPayment, description, proofDocument } = req.body;
    const coordinatorId = req.user.id;

    if (!memberId || !amount || amount <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "memberId and positive amount are required." });
    }

    // Verify coordinator–member relationship
    const assignment = await MemberAssignment.findOne({ coordinator: coordinatorId, member: memberId });
    if (!assignment) {
      await session.abortTransaction();
      return res.status(403).json({ success: false, message: "This member is not under your coordination." });
    }

    const coordinator = await User.findById(coordinatorId).select("hq").session(session);

    // Ensure wallets exist
    await ensureMemberWallet(memberId, coordinatorId, session);
    await ensureCoordinatorWallet(coordinatorId, coordinator.hq, session);

    // Update balances
    const mWallet = await creditMemberWallet(memberId, amount, session);
    const cWallet = await creditCoordinatorWallet(coordinatorId, amount, session);

    // Create twin transactions
    const memberTx = await WalletTransaction.create({
      memberId,
      coordinatorId,
      type: "deposit",
      direction: "credit",
      amount,
      memberWalletBalanceAfter: mWallet.balance,
      coordinatorWalletBalanceAfter: cWallet.balance,
      description: description || "Member deposit",
      modeOfPayment: modeOfPayment || "Cash",
      proofDocument: proofDocument || null,
      performedBy: coordinatorId,
      performedByRole: "Collection Admin",
    });

    await WalletTransaction.create({
      memberId,
      coordinatorId,
      type: "coordinator_deposit_credit",
      direction: "credit",
      amount,
      memberWalletBalanceAfter: mWallet.balance,
      coordinatorWalletBalanceAfter: cWallet.balance,
      description: description || "Member deposit received",
      modeOfPayment: modeOfPayment || "Cash",
      proofDocument: proofDocument || null,
      relatedTransactionId: memberTx._id,
      performedBy: coordinatorId,
      performedByRole: "Collection Admin",
    });

    await session.commitTransaction();
    session.endSession();

    return res.status(201).json({
      success: true,
      message: "Deposit recorded successfully.",
      data: {
        memberWalletBalance: mWallet.balance,
        coordinatorWalletBalance: cWallet.balance,
      },
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ② COLLECTION DEDUCTION — Admin deducts collection from wallets
//    POST /api/wallet/collection-deduction
// ════════════════════════════════════════════════════════════
exports.applyCollectionDeduction = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { memberId, coordinatorId, amount, collectionId, description } = req.body;
    const performedBy = req.user.id;

    if (!memberId || !coordinatorId || !amount || amount <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "memberId, coordinatorId and positive amount required." });
    }

    const mWallet = await MemberWallet.findOne({ memberId });
    if (!mWallet || mWallet.balance < amount) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "Insufficient wallet balance for this collection." });
    }

    const updatedMWallet = await debitMemberWallet(memberId, amount);
    const updatedCWallet = await debitCoordinatorWallet(coordinatorId, amount);

    const memberTx = await WalletTransaction.create({
      memberId,
      coordinatorId,
      type: "collection_deduction",
      direction: "debit",
      amount,
      collectionId: collectionId || null,
      memberWalletBalanceAfter: updatedMWallet.balance,
      coordinatorWalletBalanceAfter: updatedCWallet?.balance ?? null,
      description: description || "Collection deduction",
      modeOfPayment: "System",
      performedBy,
      performedByRole: req.user.currentRole || "Admin",
    });

    await WalletTransaction.create({
      memberId,
      coordinatorId,
      type: "coordinator_collection_debit",
      direction: "debit",
      amount,
      collectionId: collectionId || null,
      memberWalletBalanceAfter: updatedMWallet.balance,
      coordinatorWalletBalanceAfter: updatedCWallet?.balance ?? null,
      description: description || "Collection allocated",
      modeOfPayment: "System",
      relatedTransactionId: memberTx._id,
      performedBy,
      performedByRole: req.user.currentRole || "Admin",
    });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Collection deduction applied.",
      data: {
        memberWalletBalance: updatedMWallet.balance,
        coordinatorWalletBalance: updatedCWallet?.balance ?? null,
      },
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ③ GET MEMBER WALLET — member views own wallet
//    GET /api/wallet/my-wallet
// ════════════════════════════════════════════════════════════
exports.getMyWallet = async (req, res, next) => {
  try {
    const memberId = req.user.id;

    const wallet = await MemberWallet.findOne({ memberId })
      .populate("coordinatorId", "name email sfaId phone")
      .lean();

    if (!wallet) {
      return res.status(200).json({
        success: true,
        data: {
          wallet: null,
          transactions: [],
          message: "No wallet found. Wallet will be created after first deposit.",
        },
      });
    }

    const transactions = await WalletTransaction.find({
      memberId,
      type: {
        $in: [
          "deposit",
          "collection_deduction",
          "adjustment_credit",
          "adjustment_debit",
          "transfer_refund_debit",
          "transfer_in",
          "reversal",
        ],
      },
    })
      .sort({ createdAt: -1 })
      .limit(50)
      .lean();

    return res.status(200).json({
      success: true,
      data: { wallet, transactions },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ③.b GET MEMBER COORDINATORS HISTORY — member views their coordinators history
//    GET /api/wallet/my-coordinators
// ════════════════════════════════════════════════════════════
exports.getMemberCoordinatorsHistory = async (req, res, next) => {
  try {
    const memberId = req.user.id;

    // 1. Get current coordinator from MemberAssignment (if exists)
    const assignment = await MemberAssignment.findOne({ member: memberId }).lean();
    const currentCoordinatorId = assignment ? assignment.coordinator.toString() : null;

    // 2. Aggregate all wallet transactions for the member grouped by coordinator
    const aggregation = await WalletTransaction.aggregate([
      { $match: { memberId: new mongoose.Types.ObjectId(memberId) } },
      {
        $group: {
          _id: "$coordinatorId",
          totalDeposited: {
            $sum: { $cond: [{ $eq: ["$type", "deposit"] }, "$amount", 0] }
          },
          totalDeducted: {
            $sum: { $cond: [{ $eq: ["$type", "collection_deduction"] }, "$amount", 0] }
          },
          modesOfPayment: { $addToSet: "$modeOfPayment" },
          firstTransactionAt: { $min: "$createdAt" },
          lastTransactionAt: { $max: "$createdAt" },
          transactionCount: { $sum: 1 }
        }
      }
    ]);

    // Populate coordinator details manually or using a lookup
    const coordinatorIds = aggregation.map(a => a._id);
    // Also include current coordinator even if no transactions exist yet
    if (currentCoordinatorId && !coordinatorIds.some(id => id.toString() === currentCoordinatorId)) {
      coordinatorIds.push(new mongoose.Types.ObjectId(currentCoordinatorId));
      aggregation.push({
        _id: new mongoose.Types.ObjectId(currentCoordinatorId),
        totalDeposited: 0,
        totalDeducted: 0,
        modesOfPayment: [],
        firstTransactionAt: null,
        lastTransactionAt: null,
        transactionCount: 0
      });
    }

    const coordinatorsInfo = await User.find(
      { _id: { $in: coordinatorIds } },
      "name email sfaId phone hq division location"
    ).lean();

    const coordinatorWallets = await CoordinatorWallet.find(
      { coordinatorId: { $in: coordinatorIds } }
    ).lean();

    const result = aggregation.map(agg => {
      const coordInfo = coordinatorsInfo.find(c => c._id.toString() === agg._id.toString()) || {};
      const coordWallet = coordinatorWallets.find(w => w.coordinatorId.toString() === agg._id.toString()) || {};
      const isCurrent = agg._id.toString() === currentCoordinatorId;
      
      return {
        coordinator: coordInfo,
        paymentDetails: {
          phone: coordWallet.phone || coordInfo.phone || "",
          whatsapp: coordWallet.whatsapp || "",
          upiId: coordWallet.upiId || "",
          bankName: coordWallet.bankName || "",
          accountHolderName: coordWallet.accountHolderName || "",
          bankAccountNo: coordWallet.bankAccountNo || "",
          bankIfsc: coordWallet.bankIfsc || "",
          bankBranch: coordWallet.bankBranch || "",
          qrCode: coordWallet.qrCode || null,
          customInstructions: coordWallet.customInstructions || ""
        },
        isCurrent,
        stats: {
          totalDeposited: agg.totalDeposited,
          totalDeducted: agg.totalDeducted,
          transactionCount: agg.transactionCount,
          acceptedPaymentModes: agg.modesOfPayment.filter(m => m !== "System"),
          workingSince: agg.firstTransactionAt,
          lastActivity: agg.lastTransactionAt
        }
      };
    });

    // Sort: Current first, then by last activity desc
    result.sort((a, b) => {
      if (a.isCurrent && !b.isCurrent) return -1;
      if (!a.isCurrent && b.isCurrent) return 1;
      const dateA = a.stats.lastActivity ? new Date(a.stats.lastActivity).getTime() : 0;
      const dateB = b.stats.lastActivity ? new Date(b.stats.lastActivity).getTime() : 0;
      return dateB - dateA;
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ④ GET COORDINATOR WALLET — coordinator views own wallet
//    GET /api/wallet/coordinator-wallet
// ════════════════════════════════════════════════════════════
exports.getCoordinatorWallet = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;

    const wallet = await CoordinatorWallet.findOne({ coordinatorId })
      .populate("hqId", "name")
      .lean();

    // get all members that already have a wallet history with this coordinator
    const wallets = await MemberWallet.find({ coordinatorId })
      .populate("memberId", "name email phone sfaId")
      .lean();

    // get all currently assigned members even if they have no wallet yet
    const assignments = await MemberAssignment.find({ coordinator: coordinatorId })
      .populate("member", "name email phone sfaId")
      .lean();

    const memberWalletsMap = new Map();

    // 1. Add people with existing wallet history
    wallets.forEach(w => {
      if (w.memberId) {
        memberWalletsMap.set(String(w.memberId._id), w);
      }
    });

    // 2. Add currently assigned members who have NO wallet history yet (zeroes)
    assignments.forEach(a => {
      if (a.member && !memberWalletsMap.has(String(a.member._id))) {
        memberWalletsMap.set(String(a.member._id), {
          _id: a._id, // use assignment ID as dummy wallet ID to avoid react key issues
          memberId: a.member,
          coordinatorId,
          balance: 0,
          totalDeposited: 0,
          totalDeducted: 0,
          totalAdjustments: 0,
        });
      }
    });

    const memberWallets = Array.from(memberWalletsMap.values());

    const recentTransactions = await WalletTransaction.find({ coordinatorId })
      .sort({ createdAt: -1 })
      .limit(30)
      .lean();

    return res.status(200).json({
      success: true,
      data: { wallet, memberWallets, recentTransactions },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑤ ADMIN — Get any member's wallet
//    GET /api/wallet/admin/member/:memberId
// ════════════════════════════════════════════════════════════
exports.adminGetMemberWallet = async (req, res, next) => {
  try {
    const { memberId } = req.params;

    const wallet = await MemberWallet.findOne({ memberId })
      .populate("memberId", "name email sfaId hq division")
      .populate("coordinatorId", "name email sfaId")
      .lean();

    const transactions = await WalletTransaction.find({ memberId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({ success: true, data: { wallet, transactions } });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑤.b COORDINATOR — Get single assigned member wallet & history
//    GET /api/wallet/coordinator/member/:memberId
// ════════════════════════════════════════════════════════════
exports.coordinatorGetMemberWallet = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const { memberId } = req.params;

    const wallet = await MemberWallet.findOne({ memberId, coordinatorId })
      .lean();

    const member = await User.findById(memberId)
      .select("-password -refreshToken")
      .populate("hq", "name")
      .populate("division", "name")
      .lean();

    const transactions = await WalletTransaction.find({ memberId, coordinatorId })
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    return res.status(200).json({ success: true, data: { wallet, member, transactions } });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑥ ADMIN — List all wallets (member wallets overview)
//    GET /api/wallet/admin/all-member-wallets
// ════════════════════════════════════════════════════════════
// ════════════════════════════════════════════════════════════
// ⑥ ADMIN — List all wallets (member wallets overview)
//    Returns ALL approved members in the admin's scope
//    with their coordinator and wallet info (if exists).
//    GET /api/wallet/admin/all-member-wallets
// ════════════════════════════════════════════════════════════
exports.adminGetAllMemberWallets = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, coordinatorId, hqId, divisionId, search } = req.query;
    const currentRole = req.user.currentRole;

    const pipeline = [];

    // 1. Initial Match (Approved Members in Scope)
    const match = { 
      role: "Member", 
      membershipStatus: "approved" 
    };

    // Filter by Admin Scope automatically if not provided
    if (currentRole === "HQ Admin" || hqId) {
      match.hq = new mongoose.Types.ObjectId(hqId || req.user.hq);
    } else if (currentRole === "Division Admin" || divisionId) {
      match.division = new mongoose.Types.ObjectId(divisionId || req.user.division);
    } else if (currentRole === "Zone Admin" && req.user.zone) {
      match.railway_zone = new mongoose.Types.ObjectId(req.user.zone);
    }

    // Specific coordinator filter (for drill down)
    if (coordinatorId) {
       // We'll filter after lookup or here if we know the assignment
    }

    // Search filter
    if (search) {
      match.$or = [
        { name: { $regex: search, $options: "i" } },
        { sfaId: { $regex: search, $options: "i" } }
      ];
    }

    pipeline.push({ $match: match });

    // 2. Lookup Member Wallet
    pipeline.push({
      $lookup: {
        from: "memberwallets",
        localField: "_id",
        foreignField: "memberId",
        as: "wallet"
      }
    });
    pipeline.push({ $unwind: { path: "$wallet", preserveNullAndEmptyArrays: true } });

    // 3. Lookup Coordinator (Priority: Wallet coordinator, fallback to Assignment)
    // If wallet exists, it has a coordinatorId.
    // If not, we find it from MemberAssignment.
    pipeline.push({
      $lookup: {
        from: "memberassignments",
        localField: "_id",
        foreignField: "member",
        as: "assignment"
      }
    });
    pipeline.push({ $unwind: { path: "$assignment", preserveNullAndEmptyArrays: true } });

    // 4. Join with User to get coordinator details
    pipeline.push({
      $lookup: {
        from: "users",
        localField: "wallet.coordinatorId", // Try wallet first
        foreignField: "_id",
        as: "walletCoord"
      }
    });
    pipeline.push({ $unwind: { path: "$walletCoord", preserveNullAndEmptyArrays: true } });

    pipeline.push({
      $lookup: {
        from: "users",
        localField: "assignment.coordinator", // Try assignment second
        foreignField: "_id",
        as: "assignCoord"
      }
    });
    pipeline.push({ $unwind: { path: "$assignCoord", preserveNullAndEmptyArrays: true } });

    // 5. Final Shape
    pipeline.push({
      $project: {
        _id: { $ifNull: ["$wallet._id", "$_id"] }, // Key for React
        memberId: {
          _id: "$_id",
          name: "$name",
          email: "$email",
          sfaId: "$sfaId",
          hq: "$hq",
          division: "$division"
        },
        coordinatorId: {
          $cond: {
            if: { $ifNull: ["$walletCoord", false] },
            then: { _id: "$walletCoord._id", name: "$walletCoord.name", sfaId: "$walletCoord.sfaId" },
            else: {
              $cond: {
                if: { $ifNull: ["$assignCoord", false] },
                then: { _id: "$assignCoord._id", name: "$assignCoord.name", sfaId: "$assignCoord.sfaId" },
                else: null
              }
            }
          }
        },
        balance: { $ifNull: ["$wallet.balance", 0] },
        totalDeposited: { $ifNull: ["$wallet.totalDeposited", 0] },
        totalDeducted: { $ifNull: ["$wallet.totalDeducted", 0] },
        isLocked: { $ifNull: ["$wallet.isLocked", false] },
        lastTransactionAt: "$wallet.lastTransactionAt"
      }
    });

    // Post-lookup coordinator filter if requested
    if (coordinatorId) {
      pipeline.push({ $match: { "coordinatorId._id": new mongoose.Types.ObjectId(coordinatorId) } });
    }

    // 6. Sorting
    pipeline.push({ $sort: { "memberId.name": 1 } });

    // 7. Pagination
    const totalCountArr = await User.aggregate([...pipeline, { $count: "total" }]);
    const total = totalCountArr[0]?.total || 0;

    pipeline.push({ $skip: (page - 1) * limit });
    pipeline.push({ $limit: Number(limit) });

    const wallets = await User.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      data: {
        wallets,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
};


// ════════════════════════════════════════════════════════════
// ⑦ ADMIN — List all coordinator wallets
//    Returns ALL users with 'Collection Admin' role
//    in the admin's scope with their wallet info.
//    GET /api/wallet/admin/all-coordinator-wallets
// ════════════════════════════════════════════════════════════
exports.adminGetAllCoordinatorWallets = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search, hqId, divisionId } = req.query;
    const currentRole = req.user.currentRole;

    const pipeline = [];

    // 1. Match Collection Admins in scope
    const match = { 
      role: "Collection Admin",
      isActive: true
    };

    if (currentRole === "HQ Admin" || hqId) {
      match.hq = new mongoose.Types.ObjectId(hqId || req.user.hq);
    } else if (currentRole === "Division Admin" || divisionId) {
      match.division = new mongoose.Types.ObjectId(divisionId || req.user.division);
    } else if (currentRole === "Zone Admin" && req.user.zone) {
      match.railway_zone = new mongoose.Types.ObjectId(req.user.zone);
    }

    if (search) {
      match.$or = [
        { name: { $regex: search, $options: "i" } },
        { sfaId: { $regex: search, $options: "i" } }
      ];
    }

    pipeline.push({ $match: match });

    // 2. Lookup Coordinator Wallet
    pipeline.push({
      $lookup: {
        from: "coordinatorwallets",
        localField: "_id",
        foreignField: "coordinatorId",
        as: "wallet"
      }
    });
    pipeline.push({ $unwind: { path: "$wallet", preserveNullAndEmptyArrays: true } });

    // 3. Lookup HQ Name
    pipeline.push({
      $lookup: {
        from: "hqs",
        localField: "hq",
        foreignField: "_id",
        as: "hqData"
      }
    });
    pipeline.push({ $unwind: { path: "$hqData", preserveNullAndEmptyArrays: true } });

    // 4. Shape
    pipeline.push({
      $project: {
        _id: { $ifNull: ["$wallet._id", "$_id"] },
        coordinatorId: {
          _id: "$_id",
          name: "$name",
          sfaId: "$sfaId",
          email: "$email"
        },
        hqId: {
          _id: "$hqData._id",
          name: "$hqData.name"
        },
        balance: { $ifNull: ["$wallet.balance", 0] },
        totalCollected: { $ifNull: ["$wallet.totalCollected", 0] },
        totalTransferred: { $ifNull: ["$wallet.totalTransferred", 0] },
        totalRefunded: { $ifNull: ["$wallet.totalRefunded", 0] },
        lastTransactionAt: "$wallet.lastTransactionAt"
      }
    });

    pipeline.push({ $sort: { "coordinatorId.name": 1 } });

    const totalCountArr = await User.aggregate([...pipeline, { $count: "total" }]);
    const total = totalCountArr[0]?.total || 0;

    pipeline.push({ $skip: (page - 1) * limit });
    pipeline.push({ $limit: Number(limit) });

    const wallets = await User.aggregate(pipeline);

    return res.status(200).json({
      success: true,
      data: {
        wallets,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑧ ADMIN — Manual adjustment (credit / debit)
//    POST /api/wallet/admin/adjustment
// ════════════════════════════════════════════════════════════
exports.adminAdjustment = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { memberId, direction, amount, description } = req.body;
    const performedBy = req.user.id;

    if (!memberId || !direction || !amount || amount <= 0) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "memberId, direction (credit/debit), and positive amount required." });
    }
    if (!["credit", "debit"].includes(direction)) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "direction must be 'credit' or 'debit'." });
    }

    const mWallet = await MemberWallet.findOne({ memberId });
    if (!mWallet) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Member wallet not found." });
    }
    if (direction === "debit" && mWallet.balance < amount) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "Insufficient wallet balance." });
    }

    let updatedWallet;
    const txType = direction === "credit" ? "adjustment_credit" : "adjustment_debit";
    if (direction === "credit") {
      updatedWallet = await MemberWallet.findOneAndUpdate(
        { memberId },
        { $inc: { balance: amount, totalAdjustments: amount }, $set: { lastTransactionAt: new Date() } },
        { new: true }
      );
    } else {
      updatedWallet = await MemberWallet.findOneAndUpdate(
        { memberId },
        { $inc: { balance: -amount, totalAdjustments: -amount }, $set: { lastTransactionAt: new Date() } },
        { new: true }
      );
    }

    await WalletTransaction.create({
      memberId,
      coordinatorId: mWallet.coordinatorId,
      type: txType,
      direction,
      amount,
      memberWalletBalanceAfter: updatedWallet.balance,
      description: description || `Admin ${direction} adjustment`,
      modeOfPayment: "System",
      performedBy,
      performedByRole: req.user.currentRole || "Admin",
    });

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: `Wallet ${direction} adjustment of ₹${amount} applied.`,
      data: { newBalance: updatedWallet.balance },
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑨ HQ TRANSFER — Initiate settlement
//    POST /api/wallet/hq-transfer/initiate
// ════════════════════════════════════════════════════════════
exports.initiateHQTransferSettlement = async (req, res, next) => {
  try {
    const {
      memberId,
      settlementOption,     // "transfer_to_new_coordinator" | "refund_to_member"
      newCoordinatorId,
      newHqId,
    } = req.body;
    const performedBy = req.user.id;

    if (!memberId || !settlementOption) {
      return res.status(400).json({ success: false, message: "memberId and settlementOption are required." });
    }
    if (!["transfer_to_new_coordinator", "refund_to_member"].includes(settlementOption)) {
      return res.status(400).json({ success: false, message: "Invalid settlementOption." });
    }
    if (settlementOption === "transfer_to_new_coordinator" && (!newCoordinatorId || !newHqId)) {
      return res.status(400).json({ success: false, message: "newCoordinatorId and newHqId required for transfer option." });
    }

    const memberWallet = await MemberWallet.findOne({ memberId });
    if (!memberWallet) {
      return res.status(404).json({ success: false, message: "Member wallet not found." });
    }

    const deadlineDate = new Date();
    deadlineDate.setDate(deadlineDate.getDate() + 7);

    const settlement = await HQTransferSettlement.create({
      memberId,
      oldCoordinatorId: memberWallet.coordinatorId,
      newCoordinatorId: newCoordinatorId || null,
      oldHqId: (await User.findById(memberId).select("hq").lean()).hq,
      newHqId: newHqId || null,
      settlementOption,
      walletAmountAtTransfer: memberWallet.balance,
      deadlineDate,
      status: "pending",
      history: [
        {
          action: "Settlement Initiated",
          performedBy,
          performedByRole: req.user.currentRole || "Admin",
          timestamp: new Date(),
          notes: `Option: ${settlementOption}, Amount: ₹${memberWallet.balance}`,
        },
      ],
    });

    // Lock member wallet during settlement
    await MemberWallet.findOneAndUpdate(
      { memberId },
      { isLocked: true, lockReason: `HQ Transfer Settlement #${settlement._id}` }
    );

    return res.status(201).json({
      success: true,
      message: "HQ Transfer settlement initiated.",
      data: settlement,
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑩ HQ TRANSFER — Upload proof
//    POST /api/wallet/hq-transfer/:settlementId/proof
// ════════════════════════════════════════════════════════════
exports.uploadTransferProof = async (req, res, next) => {
  try {
    const { settlementId } = req.params;
    const { proofDocument } = req.body;

    if (!proofDocument) {
      return res.status(400).json({ success: false, message: "proofDocument URL is required." });
    }

    const settlement = await HQTransferSettlement.findById(settlementId);
    if (!settlement) return res.status(404).json({ success: false, message: "Settlement not found." });
    if (settlement.status !== "pending") {
      return res.status(400).json({ success: false, message: "Settlement is not in pending state." });
    }

    settlement.proofDocument = proofDocument;
    settlement.proofUploadedAt = new Date();
    settlement.status = "proof_uploaded";
    settlement.history.push({
      action: "Proof Uploaded",
      performedBy: req.user.id,
      performedByRole: req.user.currentRole || "User",
      timestamp: new Date(),
    });
    await settlement.save();

    return res.status(200).json({ success: true, message: "Proof uploaded. Awaiting admin approval.", data: settlement });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑪ HQ TRANSFER — Admin approve & complete settlement
//    POST /api/wallet/hq-transfer/:settlementId/approve
// ════════════════════════════════════════════════════════════
exports.approveHQTransferSettlement = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { settlementId } = req.params;
    const { remarks } = req.body;
    const adminId = req.user.id;

    const settlement = await HQTransferSettlement.findById(settlementId);
    if (!settlement) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Settlement not found." });
    }
    if (!["pending", "proof_uploaded"].includes(settlement.status)) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "Settlement cannot be approved in its current state." });
    }

    const memberId       = settlement.memberId;
    const oldCoordId     = settlement.oldCoordinatorId;
    const newCoordId     = settlement.newCoordinatorId;
    const amount         = settlement.walletAmountAtTransfer;
    const option         = settlement.settlementOption;

    // ── OPTION 1: Transfer wallet responsibility to new coordinator ──
    if (option === "transfer_to_new_coordinator") {
      // Debit old coordinator wallet
      const oldCWallet = await debitCoordinatorWallet(oldCoordId, amount);

      // Credit new coordinator wallet (create if not exists)
      await ensureCoordinatorWallet(newCoordId, settlement.newHqId);
      const newCWallet = await creditCoordinatorWallet(newCoordId, amount);

      // Update member wallet coordinator reference (balance unchanged)
      await MemberWallet.findOneAndUpdate(
        { memberId },
        { coordinatorId: newCoordId, isLocked: false, lockReason: null }
      );
      const mWallet = await MemberWallet.findOne({ memberId });

      // Transactions
      const oldCoordTx = await WalletTransaction.create({
        memberId, coordinatorId: oldCoordId,
        type: "coordinator_member_transfer_out", direction: "debit", amount,
        hqTransferId: settlement._id,
        memberWalletBalanceAfter: mWallet.balance,
        coordinatorWalletBalanceAfter: oldCWallet.balance,
        description: "Wallet responsibility transferred out to new coordinator",
        modeOfPayment: "System", performedBy: adminId,
        performedByRole: req.user.currentRole || "Admin",
      });

      const newCoordTx = await WalletTransaction.create({
        memberId, coordinatorId: newCoordId,
        type: "coordinator_member_transfer_in", direction: "credit", amount,
        hqTransferId: settlement._id,
        memberWalletBalanceAfter: mWallet.balance,
        coordinatorWalletBalanceAfter: newCWallet.balance,
        description: "Wallet responsibility received from old coordinator",
        modeOfPayment: "System", performedBy: adminId,
        performedByRole: req.user.currentRole || "Admin",
        relatedTransactionId: oldCoordTx._id,
      });

      const memberTx = await WalletTransaction.create({
        memberId, coordinatorId: newCoordId,
        type: "transfer_in", direction: "credit", amount: 0,
        hqTransferId: settlement._id,
        memberWalletBalanceAfter: mWallet.balance,
        description: "Wallet transferred to new coordinator — balance unchanged",
        modeOfPayment: "System", performedBy: adminId,
        performedByRole: req.user.currentRole || "Admin",
      });

      settlement.memberTransactionId = memberTx._id;
      settlement.oldCoordinatorTransactionId = oldCoordTx._id;
      settlement.newCoordinatorTransactionId = newCoordTx._id;

    // ── OPTION 2: Refund wallet balance to member ──
    } else if (option === "refund_to_member") {
      // Zero out member wallet
      const updatedMWallet = await MemberWallet.findOneAndUpdate(
        { memberId },
        {
          $inc: { totalDeducted: amount },
          $set: { balance: 0, isLocked: false, lockReason: null, lastTransactionAt: new Date() },
        },
        { new: true }
      );

      // Debit old coordinator wallet
      const updatedCWallet = await CoordinatorWallet.findOneAndUpdate(
        { coordinatorId: oldCoordId },
        {
          $inc: { balance: -amount, totalRefunded: amount },
          $set: { lastTransactionAt: new Date() },
        },
        { new: true }
      );

      const memberTx = await WalletTransaction.create({
        memberId, coordinatorId: oldCoordId,
        type: "transfer_refund_debit", direction: "debit", amount,
        hqTransferId: settlement._id,
        memberWalletBalanceAfter: 0,
        coordinatorWalletBalanceAfter: updatedCWallet?.balance ?? null,
        description: "Wallet balance refunded to member on HQ transfer",
        modeOfPayment: "System", performedBy: adminId,
        performedByRole: req.user.currentRole || "Admin",
      });

      const oldCoordTx = await WalletTransaction.create({
        memberId, coordinatorId: oldCoordId,
        type: "coordinator_member_refund", direction: "debit", amount,
        hqTransferId: settlement._id,
        memberWalletBalanceAfter: 0,
        coordinatorWalletBalanceAfter: updatedCWallet?.balance ?? null,
        description: "Refund paid to member on HQ transfer",
        modeOfPayment: "System", performedBy: adminId,
        performedByRole: req.user.currentRole || "Admin",
        relatedTransactionId: memberTx._id,
      });

      settlement.memberTransactionId = memberTx._id;
      settlement.oldCoordinatorTransactionId = oldCoordTx._id;
    }

    settlement.status = "completed";
    settlement.approvedBy = adminId;
    settlement.approvedAt = new Date();
    settlement.remarks = remarks || "";
    settlement.history.push({
      action: "Settlement Approved & Completed",
      performedBy: adminId,
      performedByRole: req.user.currentRole || "Admin",
      timestamp: new Date(),
      notes: remarks || "",
    });
    await settlement.save();

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Settlement approved and completed successfully.",
      data: settlement,
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑫ HQ TRANSFER — Reject settlement
//    POST /api/wallet/hq-transfer/:settlementId/reject
// ════════════════════════════════════════════════════════════
exports.rejectHQTransferSettlement = async (req, res, next) => {
  try {
    const { settlementId } = req.params;
    const { remarks } = req.body;

    const settlement = await HQTransferSettlement.findById(settlementId);
    if (!settlement) return res.status(404).json({ success: false, message: "Settlement not found." });

    settlement.status = "rejected";
    settlement.approvedBy = req.user.id;
    settlement.approvedAt = new Date();
    settlement.remarks = remarks || "";
    settlement.history.push({
      action: "Settlement Rejected",
      performedBy: req.user.id,
      performedByRole: req.user.currentRole || "Admin",
      timestamp: new Date(),
      notes: remarks || "Rejected by admin",
    });
    await settlement.save();

    // Unlock member wallet
    await MemberWallet.findOneAndUpdate({ memberId: settlement.memberId }, { isLocked: false, lockReason: null });

    return res.status(200).json({ success: true, message: "Settlement rejected.", data: settlement });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑬ GET all HQ transfer settlements (admin)
//    GET /api/wallet/hq-transfer/all
// ════════════════════════════════════════════════════════════
exports.getAllHQTransferSettlements = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;

    const settlements = await HQTransferSettlement.find(filter)
      .populate("memberId", "name email sfaId")
      .populate("oldCoordinatorId", "name email sfaId")
      .populate("newCoordinatorId", "name email sfaId")
      .populate("oldHqId", "name")
      .populate("newHqId", "name")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit))
      .lean();

    const total = await HQTransferSettlement.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: {
        settlements,
        pagination: { total, page: Number(page), limit: Number(limit), pages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑭ REVERSAL — Admin reversal of a transaction
//    POST /api/wallet/admin/reverse/:transactionId
// ════════════════════════════════════════════════════════════
exports.reverseTransaction = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { transactionId } = req.params;
    const { reason } = req.body;
    const performedBy = req.user.id;

    const original = await WalletTransaction.findById(transactionId);
    if (!original) {
      await session.abortTransaction();
      return res.status(404).json({ success: false, message: "Transaction not found." });
    }
    if (original.isReversed) {
      await session.abortTransaction();
      return res.status(400).json({ success: false, message: "Transaction already reversed." });
    }

    const { memberId, coordinatorId, amount, direction } = original;
    const reverseDirection = direction === "credit" ? "debit" : "credit";

    // Reverse on member wallet
    let updatedMWallet = null;
    const mWallet = await MemberWallet.findOne({ memberId });
    if (mWallet) {
      if (reverseDirection === "debit") {
        await MemberWallet.findOneAndUpdate({ memberId }, { $inc: { balance: -amount }, $set: { lastTransactionAt: new Date() } });
      } else {
        await MemberWallet.findOneAndUpdate({ memberId }, { $inc: { balance: amount }, $set: { lastTransactionAt: new Date() } });
      }
      updatedMWallet = await MemberWallet.findOne({ memberId });
    }

    const reversalTx = await WalletTransaction.create({
      memberId,
      coordinatorId,
      type: "reversal",
      direction: reverseDirection,
      amount,
      memberWalletBalanceAfter: updatedMWallet?.balance ?? null,
      description: `Reversal of transaction ${transactionId}: ${reason || "Admin reversal"}`,
      modeOfPayment: "System",
      relatedTransactionId: original._id,
      isReversal: true,
      performedBy,
      performedByRole: req.user.currentRole || "Admin",
    });

    // Mark original as reversed
    original.isReversed = true;
    await original.save();

    await session.commitTransaction();
    session.endSession();

    return res.status(200).json({
      success: true,
      message: "Transaction reversed successfully.",
      data: { reversalTransaction: reversalTx, newBalance: updatedMWallet?.balance ?? null },
    });
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑮ Coordinator — record transfer to SFA bank
//    POST /api/wallet/coordinator/transfer-to-bank
// ════════════════════════════════════════════════════════════
exports.coordinatorTransferToBank = async (req, res, next) => {
  try {
    const { amount, description, proofDocument, modeOfPayment } = req.body;
    const coordinatorId = req.user.id;

    if (!amount || amount <= 0) {
      return res.status(400).json({ success: false, message: "Positive amount required." });
    }

    const cWallet = await CoordinatorWallet.findOne({ coordinatorId });
    if (!cWallet || cWallet.balance < amount) {
      return res.status(400).json({ success: false, message: "Insufficient coordinator wallet balance." });
    }

    const updated = await CoordinatorWallet.findOneAndUpdate(
      { coordinatorId },
      {
        $inc: { balance: -amount, totalTransferred: amount },
        $set: { lastTransactionAt: new Date() },
      },
      { new: true }
    );

    await WalletTransaction.create({
      memberId: coordinatorId,    // coordinator acting as "member" for this tx
      coordinatorId,
      type: "coordinator_transfer_to_bank",
      direction: "debit",
      amount,
      coordinatorWalletBalanceAfter: updated.balance,
      description: description || "Transfer to SFA central bank",
      modeOfPayment: modeOfPayment || "Bank Transfer",
      proofDocument: proofDocument || null,
      performedBy: coordinatorId,
      performedByRole: req.user.currentRole || "Collection Admin",
    });

    return res.status(200).json({
      success: true,
      message: "Transfer to SFA bank recorded.",
      data: { coordinatorWalletBalance: updated.balance },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑯ GET wallet summary stats (admin dashboard)
//    GET /api/wallet/admin/stats
// ════════════════════════════════════════════════════════════
exports.adminWalletStats = async (req, res, next) => {
  try {
    const [memberStats] = await MemberWallet.aggregate([
      {
        $group: {
          _id: null,
          totalMemberWalletBalance: { $sum: "$balance" },
          totalDeposited: { $sum: "$totalDeposited" },
          totalDeducted: { $sum: "$totalDeducted" },
          activeWallets: { $sum: 1 },
        },
      },
    ]);

    const [coordinatorStats] = await CoordinatorWallet.aggregate([
      {
        $group: {
          _id: null,
          totalCoordinatorWalletBalance: { $sum: "$balance" },
          totalCollected: { $sum: "$totalCollected" },
          totalTransferred: { $sum: "$totalTransferred" },
          totalRefunded: { $sum: "$totalRefunded" },
          activeCoordinators: { $sum: 1 },
        },
      },
    ]);

    const pendingSettlements = await HQTransferSettlement.countDocuments({
      status: { $in: ["pending", "proof_uploaded"] },
    });

    return res.status(200).json({
      success: true,
      data: {
        members: memberStats || {},
        coordinators: coordinatorStats || {},
        pendingSettlements,
      },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑰ Coordinator — update payment acceptance details
//    POST /api/wallet/coordinator/payment-details
// ════════════════════════════════════════════════════════════
exports.updateCoordinatorPaymentDetails = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const {
      phone,
      whatsapp,
      upiId,
      bankName,
      accountHolderName,
      bankAccountNo,
      bankIfsc,
      bankBranch,
      qrCode,
      customInstructions,
    } = req.body;

    let wallet = await CoordinatorWallet.findOne({ coordinatorId });
    if (!wallet) {
       // If no wallet, we need an HQ ID to create one
       const user = await User.findById(coordinatorId).select("hq");
       wallet = await CoordinatorWallet.create({
         coordinatorId,
         hqId: user.hq,
         balance: 0,
       });
    }

    // Handle File Upload if provided
    let finalQrCode = qrCode;
    if (req.file) {
      try {
        const result = await uploadToCloudinary(req.file.buffer);
        finalQrCode = result.secure_url;
      } catch (err) {
        console.error("Cloudinary Upload Error:", err);
        // continue with existing or text-provided QR code if upload fails?
      }
    }

    wallet.phone = phone ?? wallet.phone;
    wallet.whatsapp = whatsapp ?? wallet.whatsapp;
    wallet.upiId = upiId ?? wallet.upiId;
    wallet.bankName = bankName ?? wallet.bankName;
    wallet.accountHolderName = accountHolderName ?? wallet.accountHolderName;
    wallet.bankAccountNo = bankAccountNo ?? wallet.bankAccountNo;
    wallet.bankIfsc = bankIfsc ?? wallet.bankIfsc;
    wallet.bankBranch = bankBranch ?? wallet.bankBranch;
    wallet.qrCode = finalQrCode ?? wallet.qrCode;
    wallet.customInstructions = customInstructions ?? wallet.customInstructions;

    await wallet.save();

    return res.status(200).json({
      success: true,
      message: "Payment details updated successfully.",
      data: wallet
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑱ Member — Submit Manual Payment Proof
//    POST /api/wallet/manual-payment/submit
// ════════════════════════════════════════════════════════════
exports.submitManualPaymentProof = async (req, res, next) => {
  try {
    const memberId = req.user.id;
    const { amount, coordinatorId, remarks, type, collectionId } = req.body;

    if (!amount || !coordinatorId || !req.file) {
      return res.status(400).json({ success: false, message: "Amount, coordinatorId and proof image are required." });
    }

    // Verify assignment
    const assignment = await MemberAssignment.findOne({ member: memberId, coordinator: coordinatorId });
    if (!assignment) {
      return res.status(403).json({ success: false, message: "This coordinator is not assigned to you." });
    }

    const uploadResult = await uploadToCloudinary(req.file.buffer);

    const submission = await ManualPaymentProof.create({
      memberId,
      coordinatorId,
      amount: parseFloat(amount),
      proofDocument: uploadResult.secure_url,
      remarks,
      type: type || "collection",
      collectionId: collectionId || null,
    });

    return res.status(201).json({
      success: true,
      message: "Payment proof submitted successfully! Waiting for coordinator verification.",
      data: submission,
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑲ Coordinator — Get Pending Manual Payments
//    GET /api/wallet/coordinator/pending-manual-payments
// ════════════════════════════════════════════════════════════
exports.getCoordinatorPendingManualPayments = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const submissions = await ManualPaymentProof.find({ coordinatorId, status: "pending" })
      .populate("memberId", "name sfaId email phone")
      .populate("collectionId")
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: submissions,
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑳ Coordinator — Verify Manual Payment Proof
//    POST /api/wallet/manual-payment/:submissionId/verify
// ════════════════════════════════════════════════════════════
exports.verifyManualPaymentProof = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { submissionId } = req.params;
    const { status, adminRemarks } = req.body; // status: "approved" or "rejected"
    const coordinatorId = req.user.id;

    if (!["approved", "rejected"].includes(status)) {
      throw new Error("Invalid status update requested.");
    }

    // Read with session
    const submission = await ManualPaymentProof.findById(submissionId).session(session);
    if (!submission || submission.coordinatorId.toString() !== coordinatorId) {
      throw new Error("Payment submission not found or you are not authorized to verify it.");
    }

    if (submission.status !== "pending") {
      throw new Error("This payment has already been processed.");
    }

    submission.status = status;
    submission.adminRemarks = adminRemarks || "";
    submission.verifiedBy = coordinatorId;
    submission.verifiedAt = new Date();

    if (status === "approved") {
      const { memberId, amount, proofDocument } = submission;
      const coordinatorUser = await User.findById(coordinatorId).select("hq role").session(session);

      if (!coordinatorUser) throw new Error("Coordinator user record not found.");

      // 🔒 COORDINATOR REMOVAL RULE: Re-verify role from DB
      if (!coordinatorUser.role.includes("Collection Admin")) {
        throw new Error("COORDINATOR_REMOVED: Your collection coordinator rights have been revoked.");
      }

      // Verify assignment again before balance update
      const assignment = await MemberAssignment.findOne({ member: memberId, coordinator: coordinatorId }).session(session);
      if (!assignment) {
        throw new Error("Verification failed: Member is no longer assigned to this coordinator.");
      }

      // Ensure wallets exist (with session)
      await ensureMemberWallet(memberId, coordinatorId, session);
      await ensureCoordinatorWallet(coordinatorId, coordinatorUser.hq, session);

      // Update balances (with session)
      const mWallet = await creditMemberWallet(memberId, amount, session);
      const cWallet = await creditCoordinatorWallet(coordinatorId, amount, session);

      // 🔄 Reset Non-payment tracking
      if (mWallet) {
        mWallet.consecutiveUnpaidCycles = 0;
        mWallet.totalDue = Math.max(0, (mWallet.totalDue || 0) - amount);
        await mWallet.save({ session });
      }

      // If this is a collection payment, create a Payment record
      if (submission.type === "collection" && submission.collectionId) {
        const { Collection } = require("../Models/collectionSchema");
        const { Payment } = require("../Models/paymentSchema");
        
        const col = await Collection.findById(submission.collectionId).session(session);
        if (col) {
          // Create the payment contribution record
          await Payment.create([{
            user: memberId,
            transactionId: `MPP-${submission._id.toString().slice(-6).toUpperCase()}`,
            amount: amount,
            modeOfPay: "Cash", // Default for manual verifications
            dateOfPay: new Date(),
            remark: submission.remarks || "Paid via Manual Verification",
            collectionMonth: new Date().toLocaleString('en-US', { month: 'long' }), // Fallback to current
            collectionYear: new Date().getFullYear(),
            beneficiaries: col.beneficiaryId,
            collectedBy: coordinatorId,
            collectionType: col.collectionType === "general" ? "General" : "Special"
          }], { session });
        }
      }

      // Create twin transactions
      const memberTx = await WalletTransaction.create([
        {
          memberId,
          coordinatorId,
          type: "deposit",
          direction: "credit",
          amount,
          memberWalletBalanceAfter: mWallet.balance,
          coordinatorWalletBalanceAfter: cWallet.balance,
          description: submission.type === "recharge" 
            ? "Wallet recharge approved" 
            : "Offline collection pay approved",
          modeOfPayment: "Self Pay",
          proofDocument: proofDocument,
          performedBy: coordinatorId,
          performedByRole: "Collection Admin",
          collectionId: submission.collectionId || null,
        },
      ], { session });

      await WalletTransaction.create([
        {
          memberId,
          coordinatorId,
          type: "coordinator_deposit_credit",
          direction: "credit",
          amount,
          memberWalletBalanceAfter: mWallet.balance,
          coordinatorWalletBalanceAfter: cWallet.balance,
          description: "Offline pay received and approved",
          modeOfPayment: "Self Pay",
          proofDocument: proofDocument,
          relatedTransactionId: memberTx[0]._id,
          performedBy: coordinatorId,
          performedByRole: "Collection Admin",
        },
      ], { session });

      submission.walletTransactionId = memberTx[0]._id;
    }

    await submission.save({ session });
    await session.commitTransaction();

    // 🔔 Notify Member
    const { notify } = require("../utils/notifUtils");
    try {
      await notify({
        recipientId: memberId,
        senderId: coordinatorId,
        title: status === "approved" ? "Payment Receipt Confirmed ✅" : "Payment Proof Rejected ❌",
        message: status === "approved" 
          ? (submission.type === "recharge" 
              ? `Your wallet has been recharged with ₹${amount}. Current balance: ₹${mWallet.balance}`
              : `Your collection payment of ₹${amount} has been verified and added to your record.`)
          : `Your payment proof of ₹${submission.amount} was rejected. Note: ${remarks || 'No remarks provided'}. Please contact your coordinator.`,
        type: status === "approved" ? "FINANCIAL_AID" : "REJECTION",
        metadata: { submissionId: submission._id, status }
      });
    } catch (notifErr) {
      console.error("Payment Verification Notification Error:", notifErr);
    }

    return res.status(200).json({
      success: true,
      message: `Manual payment ${status} successfully.`,
      data: submission,
    });
  } catch (err) {
    await session.abortTransaction();
    console.error("Manual Payment Verification Error: ", err);
    return res.status(err.status || 500).json({
      success: false,
      message: err.message || "An error occurred while verifying the payment."
    });
  } finally {
    session.endSession();
  }
};

// ════════════════════════════════════════════════════════════
// ㉑ Coordinator — Get Manual Payment History (Approved/Rejected)
//    GET /api/wallet/coordinator/manual-payment-history
// ════════════════════════════════════════════════════════════
exports.getCoordinatorManualPaymentHistory = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const { page = 1, limit = 20 } = req.query;

    const skip = (page - 1) * limit;

    const submissions = await ManualPaymentProof.find({
      coordinatorId,
      status: { $in: ["approved", "rejected"] },
    })
      .populate("memberId", "name sfaId email phone avatar")
      .sort({ verifiedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ManualPaymentProof.countDocuments({
      coordinatorId,
      status: { $in: ["approved", "rejected"] },
    });

    return res.status(200).json({
      success: true,
      data: submissions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ㉑.b Admin — Get All Manual Payment History (Approved/Rejected)
//    GET /api/wallet/admin/manual-payment-history
// ════════════════════════════════════════════════════════════
exports.adminGetManualPaymentHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const skip = (page - 1) * limit;

    const filter = { status: { $in: ["approved", "rejected"] } };

    // Basic role-based filtering:
    const currentRole = req.user.currentRole;
    if (currentRole === "HQ Admin" || currentRole === "Division Admin") {
      // In advanced implementations, this would map up the hierarchy. 
      // For now, if you are a Master Admin, you get everything.
    }

    const submissions = await ManualPaymentProof.find(filter)
      .populate("memberId", "name sfaId email phone avatar")
      .populate("coordinatorId", "name sfaId email phone")
      .sort({ verifiedAt: -1 })
      .skip(skip)
      .limit(parseInt(limit));

    const total = await ManualPaymentProof.countDocuments(filter);

    return res.status(200).json({
      success: true,
      data: submissions,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
      },
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ㉒ Member — Toggle Auto-Deduct
//    POST /api/wallet/toggle-auto-deduct
// ════════════════════════════════════════════════════════════
exports.toggleMemberAutoDeduct = async (req, res, next) => {
  try {
    const memberId = req.user.id;
    const { autoDeduct } = req.body;

    const wallet = await MemberWallet.findOneAndUpdate(
      { memberId },
      { $set: { autoDeduct: !!autoDeduct } },
      { new: true }
    );

    return res.status(200).json({
      success: true,
      message: `Auto-deduction ${wallet.autoDeduct ? 'enabled' : 'disabled'} successfully.`,
      data: wallet,
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ㉓ Coordinator — Deduct from Member Wallet for Collection
//    POST /api/wallet/coordinator/deduct-member-wallet
// ════════════════════════════════════════════════════════════
exports.deductFromMemberWallet = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { memberId, collectionId, amount, description } = req.body;
    const coordinatorId = req.user.id;

    if (!memberId || !collectionId || !amount || amount <= 0) {
      throw new Error("Missing required fields or invalid amount.");
    }

    const assignment = await MemberAssignment.findOne({ member: memberId, coordinator: coordinatorId });
    if (!assignment) {
      throw new Error("Member is not assigned to you.");
    }

    // 🔒 COORDINATOR REMOVAL RULE: Re-verify role from DB
    const coordinatorUser = await User.findById(coordinatorId).select("role");
    if (!coordinatorUser || !coordinatorUser.role.includes("Collection Admin")) {
      throw new Error("COORDINATOR_REMOVED: Your collection coordinator rights have been revoked.");
    }
    
    // Check if member already contributed
    const existingContribution = await MemberContribution.findOne({ memberId, collectionId }).session(session);
    if (existingContribution) {
      throw new Error("Contribution already recorded for this collection (no further updates can be made).");
    }

    const mWallet = await MemberWallet.findOne({ memberId }).session(session);
    if (!mWallet || mWallet.balance < amount) {
      throw new Error("Insufficient member wallet balance.");
    }

    // 1. Update balances
    const updatedMWallet = await debitMemberWallet(memberId, amount, session);
    const updatedCWallet = await debitCoordinatorWallet(coordinatorId, amount, session);

    // 2. Create transactions
    const memberTx = await WalletTransaction.create([{
      memberId,
      coordinatorId,
      type: "collection_deduction",
      direction: "debit",
      amount,
      collectionId,
      memberWalletBalanceAfter: updatedMWallet.balance,
      coordinatorWalletBalanceAfter: updatedCWallet?.balance ?? null,
      description: description || "Collection deducted from wallet",
      modeOfPayment: "System",
      performedBy: coordinatorId,
      performedByRole: "Collection Admin",
    }], { session });

    await WalletTransaction.create([{
      memberId,
      coordinatorId,
      type: "coordinator_collection_debit",
      direction: "debit",
      amount,
      collectionId,
      memberWalletBalanceAfter: updatedMWallet.balance,
      coordinatorWalletBalanceAfter: updatedCWallet?.balance ?? null,
      description: description || "Collection received from member wallet",
      modeOfPayment: "System",
      relatedTransactionId: memberTx[0]._id,
      performedBy: coordinatorId,
      performedByRole: "Collection Admin",
    }], { session });

    // 3. Record MemberContribution
    await MemberContribution.create([{
      collectionId,
      memberId,
      amountPaid: amount,
      paymentStatus: "paid",
      transactionId: memberTx[0]._id,
      paidAt: new Date(),
      remark: description || "Deducted from wallet",
    }], { session });

    // 4. Reset Non-payment tracking
    if (mWallet) {
      mWallet.consecutiveUnpaidCycles = 0;
      mWallet.totalDue = Math.max(0, (mWallet.totalDue || 0) - amount);
      await mWallet.save({ session });
    }

    await session.commitTransaction();

    // 🔔 Notify Member
    const { notify } = require("../utils/notifUtils");
    try {
      await notify({
        recipientId: memberId,
        senderId: coordinatorId,
        title: "Collection Paid (Auto-Deducted) 🏦",
        message: `₹${amount} has been deducted from your wallet for the current collection cycle.`,
        type: "COLLECTION",
        metadata: { amount, balance: updatedMWallet.balance }
      });
      
      // Check for low balance after deduction
      await checkMemberLowBalance(memberId, coordinatorId);
    } catch (notifErr) {
      console.error("Deduction Notification Error:", notifErr);
    }

    return res.status(200).json({
      success: true,
      message: "Collection deduction successful.",
      data: { balance: updatedMWallet.balance },
    });
  } catch (err) {
    await session.abortTransaction();
    console.error("Deduct Error:", err);
    return res.status(400).json({ success: false, message: err.message });
  } finally {
    session.endSession();
  }
};

// ════════════════════════════════════════════════════════════
// ㉔ Coordinator — Zero out (exempt) Member from Collection
//    POST /api/wallet/coordinator/exempt-member-collection
// ════════════════════════════════════════════════════════════
exports.exemptMemberFromCollection = async (req, res, next) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  try {
    const { memberId, collectionId, remark } = req.body;
    const coordinatorId = req.user.id;

    if (!memberId || !collectionId || !remark) {
      throw new Error("Missing required fields (memberId, collectionId, remark).");
    }

    const assignment = await MemberAssignment.findOne({ member: memberId, coordinator: coordinatorId });
    if (!assignment) {
      throw new Error("Member is not assigned to you.");
    }

    // Check if member already contributed or exempted
    const existingContribution = await MemberContribution.findOne({ memberId, collectionId }).session(session);
    if (existingContribution) {
      throw new Error("Contribution already recorded for this collection (no further updates can be made).");
    }

    // Record MemberContribution with 0 amount
    await MemberContribution.create([{
      collectionId,
      memberId,
      amountPaid: 0,
      paymentStatus: "paid", // They technically bypassed/settled this obligation
      paidAt: new Date(),
      remark: remark,
    }], { session });

    await session.commitTransaction();
    return res.status(200).json({
      success: true,
      message: `Member collection marked as 0 with remark: ${remark}`,
    });
  } catch (err) {
    await session.abortTransaction();
    console.error("Exempt Error:", err);
    return res.status(400).json({ success: false, message: err.message });
  } finally {
    session.endSession();
  }
};

/**
 * @desc    Get summary of collections for the current month (Coordinator)
 */
exports.getCoordinatorMonthlyReport = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    // 1. Get total members assigned
    const membersCount = await MemberAssignment.countDocuments({ coordinator: coordinatorId });

    // 2. Get credits (deposits) this month
    const deposits = await WalletTransaction.aggregate([
      {
        $match: {
          coordinatorId: new mongoose.Types.ObjectId(coordinatorId),
          direction: "credit",
          type: { $in: ["deposit", "coordinator_deposit_credit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }
    ]);

    // 3. Get collection deductions this month
    const deductions = await WalletTransaction.aggregate([
      {
        $match: {
          coordinatorId: new mongoose.Types.ObjectId(coordinatorId),
          direction: "debit",
          type: { $in: ["collection_deduction", "coordinator_collection_debit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      { $group: { _id: null, total: { $sum: "$amount" }, count: { $sum: 1 } } }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        month: now.toLocaleString('en-US', { month: 'long' }),
        year: now.getFullYear(),
        assignedMembersCount: membersCount,
        collectionPeriod: { start: startOfMonth, end: endOfMonth },
        stats: {
          totalCollected: deposits[0]?.total || 0,
          collectionCount: deposits[0]?.count || 0,
          totalDisbursed: deductions[0]?.total || 0,
          deductionCount: deductions[0]?.count || 0
        }
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get summary of collections for the current year (Coordinator)
 */
exports.getCoordinatorYearlyReport = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const endOfYear = new Date(now.getFullYear(), 11, 31);

    const monthlyBreakdown = await WalletTransaction.aggregate([
      {
        $match: {
          coordinatorId: new mongoose.Types.ObjectId(coordinatorId),
          direction: "credit",
          type: { $in: ["deposit", "coordinator_deposit_credit"] },
          createdAt: { $gte: startOfYear, $lte: endOfYear }
        }
      },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.month": 1 } }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        year: now.getFullYear(),
        monthlyBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get HQ-wide monthly collection summary
 * @route   GET /api/wallet/hq-admin/monthly-report
 * @access  HQ Admin
 */
exports.getHQAdminMonthlyReport = async (req, res, next) => {
  try {
    const hqId = req.user.hq;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const stats = await WalletTransaction.aggregate([
      {
        $match: {
          type: { $in: ["deposit", "coordinator_deposit_credit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      // Lookup to match HQ
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { $match: { "member.hq": new mongoose.Types.ObjectId(hqId) } },
      {
        $group: {
          _id: null,
          totalCollected: { $sum: "$amount" },
          transactionCount: { $sum: 1 },
          uniqueMembers: { $addToSet: "$memberId" }
        }
      }
    ]);

    const disbursements = await WalletTransaction.aggregate([
      {
        $match: {
          type: { $in: ["collection_deduction", "coordinator_collection_debit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { $match: { "member.hq": new mongoose.Types.ObjectId(hqId) } },
      {
        $group: {
          _id: null,
          totalDisbursed: { $sum: "$amount" },
          disbursementCount: { $sum: 1 }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        month: now.toLocaleString('en-US', { month: 'long' }),
        year: now.getFullYear(),
        totalCollected: stats[0]?.totalCollected || 0,
        transactionCount: stats[0]?.transactionCount || 0,
        uniqueMembersContributing: stats[0]?.uniqueMembers?.length || 0,
        totalDisbursed: disbursements[0]?.totalDisbursed || 0,
        disbursementCount: disbursements[0]?.disbursementCount || 0
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get HQ-wide yearly collection breakdown
 * @route   GET /api/wallet/hq-admin/yearly-report
 * @access  HQ Admin
 */
exports.getHQAdminYearlyReport = async (req, res, next) => {
  try {
    const hqId = req.user.hq;
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    
    const monthlyBreakdown = await WalletTransaction.aggregate([
      {
        $match: {
          type: { $in: ["deposit", "coordinator_deposit_credit"] },
          createdAt: { $gte: startOfYear }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { $match: { "member.hq": new mongoose.Types.ObjectId(hqId) } },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.month": 1 } }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        year: now.getFullYear(),
        monthlyBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get detailed audit report for a specific member
 * @route   GET /api/wallet/hq-admin/member-report/:memberId
 * @access  HQ Admin
 */
exports.getHQAdminMemberReport = async (req, res, next) => {
  try {
    const hqId = req.user.hq;
    const { memberId } = req.params;

    const member = await User.findOne({ _id: memberId, hq: hqId })
      .select("name sfaId email phone hrmsId status");

    if (!member) {
      return res.status(404).json({ success: false, message: "Member not found in your HQ scope." });
    }

    const wallet = await MemberWallet.findOne({ memberId });
    
    const transactions = await WalletTransaction.find({ memberId })
      .sort({ createdAt: -1 })
      .limit(100);

    const stats = await WalletTransaction.aggregate([
      { $match: { memberId: new mongoose.Types.ObjectId(memberId) } },
      {
        $group: {
          _id: "$type",
          total: { $sum: "$amount" },
          count: { $sum: 1 }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      data: {
        member,
        wallet,
        transactions,
        summary: stats
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get Division-wide monthly collection summary
 * @route   GET /api/wallet/division-admin/monthly-report
 * @access  Division Admin
 */
exports.getDivisionAdminMonthlyReport = async (req, res, next) => {
  try {
    const divisionId = req.user.division;
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    const stats = await WalletTransaction.aggregate([
      {
        $match: {
          type: { $in: ["deposit", "coordinator_deposit_credit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { $match: { "member.division": new mongoose.Types.ObjectId(divisionId) } },
      {
        $group: {
          _id: null,
          totalCollected: { $sum: "$amount" },
          transactionCount: { $sum: 1 },
          uniqueMembers: { $addToSet: "$memberId" }
        }
      }
    ]);

    const disbursements = await WalletTransaction.aggregate([
      {
        $match: {
          type: { $in: ["collection_deduction", "coordinator_collection_debit"] },
          createdAt: { $gte: startOfMonth, $lte: endOfMonth }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { $match: { "member.division": new mongoose.Types.ObjectId(divisionId) } },
      {
        $group: {
          _id: null,
          totalDisbursed: { $sum: "$amount" },
          disbursementCount: { $sum: 1 }
        }
      }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        month: now.toLocaleString('en-US', { month: 'long' }),
        year: now.getFullYear(),
        totalCollected: stats[0]?.totalCollected || 0,
        transactionCount: stats[0]?.transactionCount || 0,
        uniqueMembersContributing: stats[0]?.uniqueMembers?.length || 0,
        totalDisbursed: disbursements[0]?.totalDisbursed || 0,
        disbursementCount: disbursements[0]?.disbursementCount || 0
      }
    });
  } catch (err) {
    next(err);
  }
};

/**
 * @desc    Get Division-wide yearly collection breakdown
 * @route   GET /api/wallet/division-admin/yearly-report
 * @access  Division Admin
 */
exports.getDivisionAdminYearlyReport = async (req, res, next) => {
  try {
    const divisionId = req.user.division;
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    
    const monthlyBreakdown = await WalletTransaction.aggregate([
      {
        $match: {
          type: { $in: ["deposit", "coordinator_deposit_credit"] },
          createdAt: { $gte: startOfYear }
        }
      },
      {
        $lookup: {
          from: "users",
          localField: "memberId",
          foreignField: "_id",
          as: "member"
        }
      },
      { $unwind: "$member" },
      { $match: { "member.division": new mongoose.Types.ObjectId(divisionId) } },
      {
        $group: {
          _id: { month: { $month: "$createdAt" } },
          total: { $sum: "$amount" }
        }
      },
      { $sort: { "_id.month": 1 } }
    ]);

    return res.status(200).json({
      success: true,
      report: {
        year: now.getFullYear(),
        monthlyBreakdown
      }
    });
  } catch (err) {
    next(err);
  }
};
// ════════════════════════════════════════════════════════════
// ⑧ COORDINATOR DASHBOARD STATS
//    GET /api/wallet/coordinator/dashboard-stats
// ════════════════════════════════════════════════════════════
exports.getCoordinatorDashboardStats = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const divisionId = req.user.division;

    // 1. Total Assigned Members
    const totalMembers = await MemberAssignment.countDocuments({ coordinator: coordinatorId });

    // 2. Coordinator Wallet
    const cWallet = await CoordinatorWallet.findOne({ coordinatorId }).lean();

    // 3. Pending Payment Verifications (Direct Collection)
    const pendingPayments = await ManualPaymentProof.countDocuments({ 
      coordinatorId, 
      status: "pending", 
      type: "collection" 
    });

    // 4. Wallet Recharge Requests
    const pendingRecharges = await ManualPaymentProof.countDocuments({ 
      coordinatorId, 
      status: "pending", 
      type: "recharge" 
    });

    // 5. Due Members (Members with totalDue > 0 or in low balance)
    const dueMembersCount = await MemberWallet.countDocuments({
      coordinatorId,
      $or: [
        { totalDue: { $gt: 0 } },
        { balance: { $lt: 500 } } // Assuming 500 is low wallet threshold
      ]
    });

    // 6. Active Collection (Fetch latest active collection for this division)
    const { Collection } = require("../Models/collectionSchema");
    const activeCollection = await Collection.findOne({ 
      division: divisionId, 
      status: "active" 
    })
    .sort({ createdAt: -1 })
    .populate("beneficiaryId", "name sfaId")
    .lean();

    return res.status(200).json({
      success: true,
      data: {
        totalMembers,
        walletBalance: cWallet?.balance || 0,
        pendingPayments,
        pendingRecharges,
        dueMembersCount,
        activeCollection: activeCollection ? {
          _id: activeCollection._id,
          title: activeCollection.reason,
          beneficiary: activeCollection.beneficiaryId?.name,
          amount: activeCollection.amount,
          initiatedAt: activeCollection.createdAt
        } : null
      }
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// ⑨ COORDINATOR NOTIFICATIONS
//    POST /api/wallet/coordinator/send-notification
// ════════════════════════════════════════════════════════════
exports.sendNotificationToAssignedMembers = async (req, res, next) => {
  try {
    const coordinatorId = req.user.id;
    const { memberIds, title, message, type = "ANNOUNCEMENT", priority = "Normal" } = req.body;
    const { notify } = require("../utils/notifUtils");

    if (!title || !message) {
      return res.status(400).json({ success: false, message: "Title and message are required." });
    }

    let targets = [];
    if (memberIds && Array.isArray(memberIds) && memberIds.length > 0) {
      // Verify they are assigned
      const assignments = await MemberAssignment.find({ 
        coordinator: coordinatorId, 
        member: { $in: memberIds } 
      });
      targets = assignments.map(a => a.member);
    } else {
      // Send to all assigned members
      const assignments = await MemberAssignment.find({ coordinator: coordinatorId });
      targets = assignments.map(a => a.member);
    }

    if (targets.length === 0) {
      return res.status(400).json({ success: false, message: "No valid members selected." });
    }

    // Send notifications in bulk
    await Promise.all(targets.map(memberId => 
      notify({
        recipientId: memberId,
        senderId: coordinatorId,
        title: `${priority === 'Urgent' ? '🚨 ' : ''}${title}`,
        message,
        type,
        metadata: { priority, senderRole: 'Coordinator' }
      })
    ));

    return res.status(200).json({ 
      success: true, 
      message: `Notification sent to ${targets.length} members.` 
    });
  } catch (err) {
    next(err);
  }
};

// ════════════════════════════════════════════════════════════
// 🔟 HELPER: CHECK LOW BALANCE & NOTIFY
// ════════════════════════════════════════════════════════════
const checkMemberLowBalance = async (memberId, coordinatorId) => {
  try {
    const { MemberWallet } = require("../Models/walletSchema");
    const { notify } = require("../utils/notifUtils");
    const { User } = require("../Models/userSchema");
    
    const wallet = await MemberWallet.findOne({ memberId });
    if (!wallet) return;

    // Threshold 500
    if (wallet.balance < 500) {
      // Notify Member
      await notify({
        recipientId: memberId,
        senderId: coordinatorId || "SYSTEM",
        title: "⚠️ Low Wallet Balance",
        message: `Your SFA Wallet balance is ₹${wallet.balance}. Please recharge to ensure uninterrupted automatic contributions.`,
        type: "ALERT",
        metadata: { currentBalance: wallet.balance, threshold: 500 }
      });

      // Notify Coordinator
      if (coordinatorId) {
        const member = await User.findById(memberId).select("name sfaId");
        await notify({
          recipientId: coordinatorId,
          senderId: "SYSTEM",
          title: "📢 Low Balance Alert: Assigned Member",
          message: `Member ${member?.name} (${member?.sfaId}) has a low wallet balance of ₹${wallet.balance}.`,
          type: "ALERT",
          metadata: { memberId, currentBalance: wallet.balance }
        });
      }
    }
  } catch (err) {
    console.error("Low Balance Notification Error:", err);
  }
};

exports.checkMemberLowBalance = checkMemberLowBalance;

