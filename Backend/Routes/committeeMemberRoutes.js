const Router = require('express')
const {getCommitteeFinancialRequests, getCommitteeRequestDetails, submitCommitteeReview, submitCentralCommitteeReview} = require('../Controller/financialRequestController')
const { getAllDivisions } = require('../Controller/zoneDivisionHQ.masterDataController')
const { verifyCommitteeMember } = require('../Middleware/verifyCommitteMembersMiddleware')
const { verifyAccessToken } = require('../Middleware/authMiddleware')
const committeeMemberRoutes = Router();

// Master Data for Committee
committeeMemberRoutes.get("/get-all-divisions", verifyAccessToken, verifyCommitteeMember, getAllDivisions)

// Get all financial requests assigned to this committee member
committeeMemberRoutes.get("/financial-requests", verifyAccessToken, verifyCommitteeMember, getCommitteeFinancialRequests)

// Get single financial request details by ID
committeeMemberRoutes.get("/financial-request/:requestId", verifyAccessToken, verifyCommitteeMember, getCommitteeRequestDetails)

// Submit review for a financial request
committeeMemberRoutes.put("/financial-request/:requestId/review", verifyAccessToken, verifyCommitteeMember, submitCommitteeReview)

// Finalize central committee review (Manual Flow)
committeeMemberRoutes.put("/central-review/:requestId", verifyAccessToken, submitCentralCommitteeReview)


module.exports = committeeMemberRoutes
