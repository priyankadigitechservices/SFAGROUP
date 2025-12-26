const Router = require('express')
const {getCommitteeFinancialRequests, getCommitteeRequestDetails, submitCommitteeReview} = require('../Controller/financialRequestController')
const { verifyCommitteeMember } = require('../Middleware/verifyCommitteMembersMiddleware')
const { verifyAccessToken } = require('../Middleware/authMiddleware')
const committeeMemberRoutes = Router();

// Get all financial requests assigned to this committee member
committeeMemberRoutes.get("/financial-requests", verifyAccessToken, verifyCommitteeMember, getCommitteeFinancialRequests)

// Get single financial request details by ID
committeeMemberRoutes.get("/financial-request/:requestId", verifyAccessToken, verifyCommitteeMember, getCommitteeRequestDetails)

// Submit review for a financial request
committeeMemberRoutes.put("/financial-request/:requestId/review", verifyAccessToken, verifyCommitteeMember, submitCommitteeReview)


module.exports = committeeMemberRoutes
