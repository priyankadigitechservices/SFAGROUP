const mongoose = require("mongoose");

const FinancialHelpRequestSchema = new mongoose.Schema({
  // ========== BASIC REQUEST INFORMATION ==========
  memberId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
    index: true
  },
  memberName: String, // Cached for quick access
  memberCMSID: String, // Cached for quick access
  
  // Request Period
  requestMonth: {
    type: String,
    required: true
  },
  requestYear: {
    type: String,
    required: true
  },
  
  // Brief Description (reason for help)
  briefDescription: {
    type: String,
    required: true,
    trim: true
  },
  
  // ========== CASE TYPE & SPECIFIC DOCUMENTS ==========
  // Case Type (Sick, Removal, Death, SPAD, Dismissed)
  caseType: {
    type: String,
    enum: ['sick', 'removal', 'death', 'spad', 'dismissed'],
    required: false, // Backward compatibility - will become required later
    index: true
  },
  
  // Strategy/Category determined by committee
  verifiedStrategy: {
    type: String,
    enum: ['general', 'special', 'emergency', 'spad'],
    default: 'general'
  },
  
  // Case-specific documents (categorized by document type)
  caseSpecificDocuments: [
    {
      category: {
        type: String,
        required: true
      },
      documentName: {
        type: String,
        required: true
      },
      documentPath: {
        type: String,
        required: true
      },
      isRequired: {
        type: Boolean,
        default: false
      },
      uploadedAt: {
        type: Date,
        default: Date.now
      },
      verificationStatus: {
        type: String,
        enum: ['pending', 'verified', 'rejected'],
        default: 'pending'
      },
      remarks: {
        type: String,
        trim: true
      }
    }
  ],
  
  // Auto-reject status and conditions
  autoRejectStatus: {
    isRejected: {
      type: Boolean,
      default: false
    },
    rejectionReasons: [{
      type: String
    }],
    checkedAt: {
      type: Date
    }
  },
  
  // Self-declarations specific to case type
  selfDeclarations: [
    {
      declarationType: {
        type: String,
        required: true
      },
      declarationText: {
        type: String,
        required: true
      },
      accepted: {
        type: Boolean,
        required: true
      },
      acceptedAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  
  // Additional fields for SPAD case
  additionalCaseFields: {
    enquiryStatus: {
      type: String,
      enum: ['Pending', 'Completed', 'Under Review'],
      default: null
    }
  },
  
  // ========== STATUS DETAILS (from form - multiple rows) ==========
  statusDetails: [
    {
      startDate: {
        type: Date,
        required: true
      },
      endDate: {
        type: Date,
        required: true
      },
      statusDescription: {
        type: String,
        required: true,
        trim: true
      },
      relatedDocument: {
        type: String, // file path
        default: null
      },
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  
  // ========== ADDITIONAL DOCUMENTS ==========
  additionalDocuments: [
    {
      documentName: {
        type: String,
        required: true
      },
      documentPath: {
        type: String,
        required: true
      },
      uploadedAt: {
        type: Date,
        default: Date.now
      }
    }
  ],
  
  // Pay Slip Document
  paySlipFile: {
    type: String, // Cloudinary URL
    required: true
  },
  
  // Declaration
  declarationAccepted: {
    type: Boolean,
    required: true,
    default: false
  },
  
  // ========== CURRENT STATUS ==========
  currentStatus: {
    type: String,
    enum: [
      "submitted",                    // Initial submission by member
      "coordinator_review",           // Under Coordinator review
      "coordinator_approved",         // Coordinator approved
      "hq_review",                    // Under HQ Admin review
      "hq_approved",                  // HQ Admin approved
      "hq_rejected",                  // HQ Admin rejected
      "hq_manual_initiated",          // Initiated by HQ Admin manually
      "manual_initiated",             // Initiated by Div Admin manually
      "division_review",              // Under Division Admin review (Forwarded from HQ)
      "ready_for_committee",          // Division Admin approved, ready for committee assignment
      "division_rejected",            // Division Admin rejected
      "division_committee_review",    // Under Division Committee review (Manual flow)
      "central_committee_review",     // Under Central Committee review (Manual flow)
      "central_committee_approved",   // Central Committee approved
      "ready_for_activation",         // Approved by all tiers, back to Div Admin/Committee for launch
      "in_committee_review",          // With decision committee (Standard flow)
      "committee_approved",           // All committee members approved (Standard flow)
      "committee_rejected",           // Any committee member rejected
      "verified_by_division_admin",   // Division admin reviewed and verified
      "collection_initiated",         // Division admin started collection
      "completed",                     // Process completed
      "withdrawn",                      // Withdrawn by member
      "clarification_requested"         // Back to requester/admin for more info
    ],
    default: "submitted",
    index: true
  },

  isManualInitiation: {
    type: Boolean,
    default: false
  },

  initiatedBy: {
    adminId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    adminName: String,
    adminRole: String
  },

  // ========== COORDINATOR REVIEW (First Stage) ==========
  coordinatorReview: {
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    reviewerName: String,
    reviewedAt: Date,
    decision: {
      type: String,
      enum: ["approved", "rejected", "pending"],
      default: "pending"
    },
    notes: {
      type: String,
      trim: true
    }
  },
  
  // ========== HQ ADMIN REVIEW ==========
  hqAdminReview: {
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    reviewerName: String,
    reviewDate: Date,
    decision: {
      type: String,
      enum: ["approved", "rejected", "pending"],
      default: "pending"
    },
    notes: {
      type: String,
      trim: true
    },
    reviewedAt: Date
  },
  
  // ========== DECISION COMMITTEE REVIEWS (Multiple members) ==========
  committeeReviews: [
    {
      committeeMemberId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
      },
      memberName: String,
      memberDesignation: String,
      
      // Document-wise remarks
      documentReviews: [
        {
          documentId: mongoose.Schema.Types.ObjectId, // Reference to document in additionalDocuments
          documentName: String,
          remarks: {
            type: String,
            trim: true
          }
        }
      ],
      
      // Final overall opinion/comment
      finalComment: {
        type: String,
        trim: true
      },
      
      // Decision
      decision: {
        type: String,
        enum: ["approved", "rejected", "pending"],
        default: "pending"
      },
      
      // Timestamps
      reviewStartedAt: {
        type: Date,
        default: Date.now
      },
      reviewSubmittedAt: Date,
      
      // Lock mechanism (once submitted, cannot change)
      isLocked: {
        type: Boolean,
        default: false
      }
    }
  ],
  
  // ========== COMMITTEE REVIEW SUMMARY (Auto-calculated) ==========
  committeeReviewSummary: {
    totalMembers: {
      type: Number,
      default: 0
    },
    approvedCount: {
      type: Number,
      default: 0
    },
    rejectedCount: {
      type: Number,
      default: 0
    },
    pendingCount: {
      type: Number,
      default: 0
    },
    allApproved: {
      type: Boolean,
      default: false
    },
    anyRejected: {
      type: Boolean,
      default: false
    },
    reviewCompletedAt: Date
  },
  
  // ========== DIVISION ADMIN REVIEW ==========
  divisionAdminReview: {
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    reviewerName: String,
    reviewedAt: Date,
    notes: String,
    collectionMonth: String,
    collectionYear: String
  },

  // ========== DIVISION ADMIN - COLLECTION INITIATION ==========
  collectionDetails: {
    divisionAdminId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    divisionAdminName: String,
    collectionStartDate: Date,
    collectionReferenceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Collection",
      default: null
    },
    notes: {
      type: String,
      trim: true
    },
    initiatedAt: Date
  },
  
  // ========== CENTRAL COMMITTEE REVIEW (Final Stage) ==========
  centralCommitteeReview: {
    reviewerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    reviewerName: String,
    reviewedAt: Date,
    decision: {
      type: String,
      enum: ["approved", "rejected", "clarify", "pending"],
      default: "pending"
    },
    remarks: {
      type: String,
      trim: true
    },
    finalApprovedAmount: {
      type: Number,
      default: 0
    },
    collectionType: {
      type: String,
      enum: ['Normal Collection', 'Emergency Collection', 'Special Collection', 'Joint Division Collection'],
      default: 'Normal Collection'
    },
    contributionPerMember: {
      type: Number,
      default: 0
    },
    jointDivisions: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Division"
      }
    ]
  },

  // ========== WORKFLOW STATUSES & HISTORY ==========
  history: [
    {
      action: {
        type: String,
        required: true
      },
      performedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User"
      },
      performedByName: String,
      performedByRole: String,
      timestamp: {
        type: Date,
        default: Date.now
      },
      notes: String,
      statusBefore: String,
      statusAfter: String
    }
  ],
  
  // ========== TIMESTAMPS ==========
  submittedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdatedAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date
  
}, {
  timestamps: true
});

// ========== INDEXES FOR PERFORMANCE ==========
FinancialHelpRequestSchema.index({ memberId: 1, currentStatus: 1 });
FinancialHelpRequestSchema.index({ submittedAt: -1 });
FinancialHelpRequestSchema.index({ "committeeReviews.committeeMemberId": 1 });
FinancialHelpRequestSchema.index({ "hqAdminReview.reviewerId": 1 });

// ========== METHODS ==========

// Method to update committee review summary
FinancialHelpRequestSchema.methods.updateCommitteeReviewSummary = function() {
  const totalMembers = this.committeeReviews.length;
  const approvedCount = this.committeeReviews.filter(r => r.decision === "approved").length;
  const rejectedCount = this.committeeReviews.filter(r => r.decision === "rejected").length;
  const pendingCount = this.committeeReviews.filter(r => r.decision === "pending").length;
  
  this.committeeReviewSummary = {
    totalMembers,
    approvedCount,
    rejectedCount,
    pendingCount,
    allApproved: totalMembers > 0 && approvedCount === totalMembers,
    anyRejected: rejectedCount > 0,
    reviewCompletedAt: (approvedCount + rejectedCount === totalMembers) ? new Date() : null
  };
};

// Method to add history entry
FinancialHelpRequestSchema.methods.addHistory = function(action, performedBy, performedByName, performedByRole, notes, statusBefore, statusAfter) {
  this.history.push({
    action,
    performedBy,
    performedByName,
    performedByRole,
    timestamp: new Date(),
    notes,
    statusBefore,
    statusAfter
  });
};

// ========== MIDDLEWARE ==========

// Update lastUpdatedAt on save
FinancialHelpRequestSchema.pre("save", function(next) {
  this.lastUpdatedAt = new Date();
  next();
});

module.exports = mongoose.model("FinancialHelpRequest", FinancialHelpRequestSchema);