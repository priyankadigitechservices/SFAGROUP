const {
  validateCaseType,
  getRequiredDocuments,
  getCaseTypeConfig,
  COMMON_MANDATORY_DOCUMENTS,
  getAutoRejectConditions,
  getSelfDeclarations
} = require('../config/caseTypesConfig');

/**
 * Middleware to validate case-specific documents
 * Ensures all required documents are uploaded for the selected case type
 */
const validateCaseDocuments = (req, res, next) => {
  try {
    const { caseType, selfDeclarations, additionalCaseFields } = req.body;

    // If no case type provided, skip validation (backward compatibility)
    if (!caseType) {
      return next();
    }

    // Validate case type
    if (!validateCaseType(caseType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid case type selected',
        validCaseTypes: ['sick', 'removal', 'death', 'spad', 'dismissed']
      });
    }

    // Get configuration for this case type
    const caseConfig = getCaseTypeConfig(caseType);
    if (!caseConfig) {
      return res.status(400).json({
        success: false,
        message: 'Case type configuration not found'
      });
    }

    // Get uploaded files
    const caseSpecificFiles = req.files?.caseSpecificDocuments || [];
    const commonDocFiles = req.files?.commonDocuments || [];
    
    // Parse case specific document categories from body
    const uploadedCategories = req.body.caseDocumentCategories 
      ? JSON.parse(req.body.caseDocumentCategories) 
      : [];

    // Validate required case-specific documents
    const requiredDocs = getRequiredDocuments(caseType);
    const missingDocuments = [];

    requiredDocs.forEach(doc => {
      const isUploaded = uploadedCategories.includes(doc.category);
      if (!isUploaded) {
        missingDocuments.push({
          category: doc.category,
          name: doc.name.en,
          nameHi: doc.name.hi
        });
      }
    });

    // Validate common mandatory documents
    const uploadedCommonCategories = req.body.commonDocumentCategories 
      ? JSON.parse(req.body.commonDocumentCategories) 
      : [];

    COMMON_MANDATORY_DOCUMENTS.forEach(doc => {
      if (doc.isRequired) {
        const isUploaded = uploadedCommonCategories.includes(doc.category);
        if (!isUploaded) {
          missingDocuments.push({
            category: doc.category,
            name: doc.name.en,
            nameHi: doc.name.hi
          });
        }
      }
    });

    if (missingDocuments.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Missing required documents',
        missingDocuments
      });
    }

    // Validate self-declarations
    const requiredDeclarations = getSelfDeclarations(caseType);
    const parsedDeclarations = selfDeclarations 
      ? (typeof selfDeclarations === 'string' ? JSON.parse(selfDeclarations) : selfDeclarations)
      : [];

    const missingDeclarations = [];

    requiredDeclarations.forEach(decl => {
      if (decl.isRequired) {
        const found = parsedDeclarations.find(d => d.declarationType === decl.declarationType);
        if (!found || !found.accepted) {
          missingDeclarations.push({
            type: decl.declarationType,
            text: decl.text.en,
            textHi: decl.text.hi
          });
        }
      }
    });

    if (missingDeclarations.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Required declarations not accepted',
        missingDeclarations
      });
    }

    // Validate SPAD additional fields
    if (caseType === 'spad') {
      const parsedAdditionalFields = additionalCaseFields 
        ? (typeof additionalCaseFields === 'string' ? JSON.parse(additionalCaseFields) : additionalCaseFields)
        : {};

      if (!parsedAdditionalFields.enquiryStatus) {
        return res.status(400).json({
          success: false,
          message: 'Enquiry status is required for SPAD case'
        });
      }
    }

    // All validations passed
    next();

  } catch (error) {
    console.error('Error in validateCaseDocuments middleware:', error);
    return res.status(500).json({
      success: false,
      message: 'Error validating case documents',
      error: error.message
    });
  }
};

/**
 * Helper function to check auto-reject conditions
 * Call this in the controller after document processing
 */
const checkAutoRejectConditions = (caseType, documentData, userData) => {
  const autoRejectStatus = {
    isRejected: false,
    rejectionReasons: [],
    checkedAt: new Date()
  };

  const conditions = getAutoRejectConditions(caseType);

  if (caseType === 'sick') {
    // Check if duty is joined during sick period
    // This would need additional data from form - for now just placeholder
    const dutyJoined = userData?.dutyJoined || false;
    if (dutyJoined) {
      autoRejectStatus.isRejected = true;
      autoRejectStatus.rejectionReasons.push('Duty joined during sick period');
    }

    // Check if certificate is expired
    // This would need certificate validation logic
    const certificateExpired = userData?.certificateExpired || false;
    if (certificateExpired) {
      autoRejectStatus.isRejected = true;
      autoRejectStatus.rejectionReasons.push('Medical certificate expired or invalid');
    }
  }

  return autoRejectStatus;
};

module.exports = {
  validateCaseDocuments,
  checkAutoRejectConditions
};
