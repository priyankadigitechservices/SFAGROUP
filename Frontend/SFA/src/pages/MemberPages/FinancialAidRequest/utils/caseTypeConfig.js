// Frontend configuration matching backend caseTypesConfig.js
// This provides the same structure for frontend form rendering

export const CASE_TYPES = {
  SICK: 'sick',
  REMOVAL: 'removal',
  DEATH: 'death',
  SPAD: 'spad',
  DISMISSED: 'dismissed'
};

export const CASE_TYPE_CONFIG = {
  [CASE_TYPES.SICK]: {
    name: {
      en: 'Sick Case (Long Railway Sick)',
      hi: 'बीमारी का मामला (लंबी रेलवे बीमारी)'
    },
    requiredDocuments: [
      {
        category: 'railway_medical_certificate',
        name: {
          en: 'Railway Medical Certificate (Current + Continuation)',
          hi: 'रेलवे चिकित्सा प्रमाणपत्र (वर्तमान + निरंतरता)'
        },
        isRequired: true,
        helpText: {
          en: 'Must clearly show sick period and validity',
          hi: 'बीमारी की अवधि और वैधता स्पष्ट रूप से दिखानी चाहिए'
        }
      },
      {
        category: 'sick_leave_sanction',
        name: {
          en: 'Sick Leave Sanction Order',
          hi: 'बीमारी अवकाश स्वीकृति आदेश'
        },
        isRequired: true,
        helpText: {
          en: 'Proof that sick leave is officially approved',
          hi: 'प्रमाण कि बीमारी अवकाश आधिकारिक रूप से स्वीकृत है'
        }
      },
      {
        category: 'leave_account_statement',
        name: {
          en: 'Leave Account Statement (LAP / HLAP Status)',
          hi: 'छुट्टी खाता विवरण (LAP / HLAP स्थिति)'
        },
        isRequired: true,
        helpText: {
          en: 'Should reflect leave balance and current status',
          hi: 'छुट्टी शेष और वर्तमान स्थिति को दर्शाना चाहिए'
        }
      },
      {
        category: 'last_three_months_payslip',
        name: {
          en: 'Last 3 Months Pay Slip',
          hi: 'पिछले 3 महीने की वेतन पर्ची'
        },
        isRequired: true,
        helpText: {
          en: 'To verify income during sick period',
          hi: 'बीमारी की अवधि के दौरान आय सत्यापित करने के लिए'
        }
      },
      {
        category: 'zero_pay_slip',
        name: {
          en: 'Zero Pay Slip / Salary Not Drawn Certificate',
          hi: 'शून्य वेतन पर्ची / वेतन नहीं मिला प्रमाणपत्र'
        },
        isRequired: false,
        helpText: {
          en: 'Required only if salary is NIL or not drawn',
          hi: 'केवल तभी आवश्यक है जब वेतन शून्य हो या नहीं मिला हो'
        }
      }
    ],
    selfDeclarations: [
      {
        declarationType: 'duty_not_joined',
        text: {
          en: 'I have not currently joined duty',
          hi: 'मैं वर्तमान में ड्यूटी ज्वाइन नहीं किया हूँ'
        },
        isRequired: true
      }
    ],
    autoRejectConditions: [
      {
        condition: 'duty_joined_during_sick',
        description: {
          en: 'If duty is joined during sick period',
          hi: 'यदि बीमारी की अवधि के दौरान ड्यूटी ज्वाइन की गई है'
        }
      },
      {
        condition: 'certificate_expired',
        description: {
          en: 'If certificate is expired / invalid',
          hi: 'यदि प्रमाणपत्र समाप्त / अमान्य है'
        }
      }
    ]
  },

  [CASE_TYPES.REMOVAL]: {
    name: {
      en: 'Removal Case',
      hi: 'पदच्युत मामला'
    },
    requiredDocuments: [
      {
        category: 'removal_order',
        name: {
          en: 'Removal Order (Office Order Copy)',
          hi: 'पदच्युत आदेश (कार्यालय आदेश प्रति)'
        },
        isRequired: true,
        helpText: {
          en: 'Final order issued by administration',
          hi: 'प्रशासन द्वारा जारी अंतिम आदेश'
        }
      },
      {
        category: 'service_record',
        name: {
          en: 'Service Record Extract / Last Pay Certificate',
          hi: 'सेवा रिकॉर्ड उद्धरण / अंतिम वेतन प्रमाणपत्र'
        },
        isRequired: true,
        helpText: {
          en: 'Proof of last working and salary status',
          hi: 'अंतिम कार्य और वेतन स्थिति का प्रमाण'
        }
      },
      {
        category: 'appeal_revision_proof',
        name: {
          en: 'Appeal / Revision Filed Proof',
          hi: 'अपील / पुनरीक्षण दायर प्रमाण'
        },
        isRequired: false,
        helpText: {
          en: 'If any appeal is under process',
          hi: 'यदि कोई अपील प्रक्रिया में है'
        }
      },
      {
        category: 'family_dependency_certificate',
        name: {
          en: 'Family Dependency Certificate',
          hi: 'परिवार निर्भरता प्रमाणपत्र'
        },
        isRequired: true,
        helpText: {
          en: 'Proof that family depends on the employee',
          hi: 'प्रमाण कि परिवार कर्मचारी पर निर्भर है'
        }
      }
    ],
    selfDeclarations: [
      {
        declarationType: 'no_other_income',
        text: {
          en: 'No other source of income',
          hi: 'कोई अन्य आय का स्रोत नहीं है'
        },
        isRequired: true
      }
    ],
    autoRejectConditions: []
  },

  [CASE_TYPES.DEATH]: {
    name: {
      en: 'Death Case',
      hi: 'मृत्यु मामला'
    },
    requiredDocuments: [
      {
        category: 'death_certificate',
        name: {
          en: 'Death Certificate (Municipal / Hospital)',
          hi: 'मृत्यु प्रमाणपत्र (नगरपालिका / अस्पताल)'
        },
        isRequired: true,
        helpText: {
          en: 'Official death certificate from authorized authority',
          hi: 'अधिकृत प्राधिकारी से आधिकारिक मृत्यु प्रमाणपत्र'
        }
      },
      {
        category: 'service_identity_proof',
        name: {
          en: 'Service Identity Proof (Employee ID / Service Card)',
          hi: 'सेवा पहचान प्रमाण (कर्मचारी आईडी / सेवा कार्ड)'
        },
        isRequired: true,
        helpText: {
          en: 'Proof of employee service record',
          hi: 'कर्मचारी सेवा रिकॉर्ड का प्रमाण'
        }
      },
      {
        category: 'legal_heir_certificate',
        name: {
          en: 'Legal Heir Certificate',
          hi: 'कानूनी उत्तराधिकारी प्रमाणपत्र'
        },
        isRequired: true,
        helpText: {
          en: 'For eligibility confirmation',
          hi: 'पात्रता पुष्टि के लिए'
        }
      },
      {
        category: 'family_bank_details',
        name: {
          en: 'Family Member Bank Details',
          hi: 'परिवार के सदस्य के बैंक विवरण'
        },
        isRequired: true,
        helpText: {
          en: 'Account must belong to dependent family',
          hi: 'खाता आश्रित परिवार का होना चाहिए'
        }
      },
      {
        category: 'dependency_proof',
        name: {
          en: 'Dependency Proof (Ration Card / Family Certificate)',
          hi: 'निर्भरता प्रमाण (राशन कार्ड / परिवार प्रमाणपत्र)'
        },
        isRequired: true,
        helpText: {
          en: 'Proof of family dependency',
          hi: 'परिवार निर्भरता का प्रमाण'
        }
      },
      {
        category: 'duty_accident_certificate',
        name: {
          en: 'Accident / Duty Certificate',
          hi: 'दुर्घटना / ड्यूटी प्रमाणपत्र'
        },
        isRequired: false,
        helpText: {
          en: 'Required if death occurred on duty',
          hi: 'यदि मृत्यु ड्यूटी पर हुई हो तो आवश्यक'
        }
      }
    ],
    selfDeclarations: [],
    autoRejectConditions: []
  },

  [CASE_TYPES.SPAD]: {
    name: {
      en: 'SPAD Case',
      hi: 'एसपीएडी मामला'
    },
    requiredDocuments: [
      {
        category: 'spad_incident_memo',
        name: {
          en: 'SPAD Incident Memo / DRM Report Extract',
          hi: 'एसपीएडी घटना ज्ञापन / डीआरएम रिपोर्ट उद्धरण'
        },
        isRequired: true,
        helpText: {
          en: 'Official incident report documentation',
          hi: 'आधिकारिक घटना रिपोर्ट दस्तावेज़ीकरण'
        }
      },
      {
        category: 'competent_authority_order',
        name: {
          en: 'Competent Authority Order (Suspension / Punishment)',
          hi: 'सक्षम प्राधिकारी आदेश (निलंबन / दंड)'
        },
        isRequired: true,
        helpText: {
          en: 'Suspension or punishment order',
          hi: 'निलंबन या दंड आदेश'
        }
      },
      {
        category: 'leave_suspension_status',
        name: {
          en: 'Leave / Suspension Status Proof',
          hi: 'छुट्टी / निलंबन स्थिति प्रमाण'
        },
        isRequired: true,
        helpText: {
          en: 'Current status documentation',
          hi: 'वर्तमान स्थिति दस्तावेज़ीकरण'
        }
      },
      {
        category: 'payslip_subsistence',
        name: {
          en: 'Last Pay Slip / Subsistence Allowance Proof',
          hi: 'अंतिम वेतन पर्ची / निर्वाह भत्ता प्रमाण'
        },
        isRequired: true,
        helpText: {
          en: 'Payment or allowance documentation',
          hi: 'भुगतान या भत्ता दस्तावेज़ीकरण'
        }
      },
      {
        category: 'medical_counseling_report',
        name: {
          en: 'Medical / Counseling Report',
          hi: 'चिकित्सा / परामर्श रिपोर्ट'
        },
        isRequired: false,
        helpText: {
          en: 'If available, medical or counseling documentation',
          hi: 'यदि उपलब्ध हो, चिकित्सा या परामर्श दस्तावेज़'
        }
      }
    ],
    selfDeclarations: [],
    autoRejectConditions: []
  },

  [CASE_TYPES.DISMISSED]: {
    name: {
      en: 'Dismissed Case',
      hi: 'बर्खास्त मामला'
    },
    requiredDocuments: [
      {
        category: 'dismissal_order',
        name: {
          en: 'Dismissal Order (Final Order Copy)',
          hi: 'बर्खास्तगी आदेश (अंतिम आदेश प्रति)'
        },
        isRequired: true,
        helpText: {
          en: 'Final dismissal order from competent authority',
          hi: 'सक्षम प्राधिकारी से अंतिम बर्खास्तगी आदेश'
        }
      },
      {
        category: 'service_pay_details',
        name: {
          en: 'Service & Pay Details (Last Drawn Pay Proof)',
          hi: 'सेवा और वेतन विवरण (अंतिम मिला वेतन प्रमाण)'
        },
        isRequired: true,
        helpText: {
          en: 'Last drawn pay proof documentation',
          hi: 'अंतिम मिला वेतन प्रमाण दस्तावेज़'
        }
      },
      {
        category: 'appeal_cat_proof',
        name: {
          en: 'Appeal / CAT Case Proof',
          hi: 'अपील / सीएटी मामला प्रमाण'
        },
        isRequired: false,
        helpText: {
          en: 'If appeal or CAT case is filed',
          hi: 'यदि अपील या सीएटी मामला दायर है'
        }
      },
      {
        category: 'family_dependency_certificate',
        name: {
          en: 'Family Dependency Certificate',
          hi: 'परिवार निर्भरता प्रमाणपत्र'
        },
        isRequired: true,
        helpText: {
          en: 'Proof of family dependency',
          hi: 'परिवार निर्भरता का प्रमाण'
        }
      }
    ],
    selfDeclarations: [
      {
        declarationType: 'no_alternative_employment',
        text: {
          en: 'No alternative employment',
          hi: 'कोई वैकल्पिक रोजगार नहीं है'
        },
        isRequired: true
      }
    ],
    autoRejectConditions: []
  }
};

export const COMMON_MANDATORY_DOCUMENTS = [
  {
    category: 'official_id_proof',
    name: {
      en: 'Official ID Proof',
      hi: 'आधिकारिक पहचान प्रमाण'
    },
    isRequired: true,
    helpText: {
      en: 'Government issued ID (Aadhar, PAN, etc.)',
      hi: 'सरकार द्वारा जारी आईडी (आधार, पैन, आदि)'
    }
  },
  {
    category: 'bank_details',
    name: {
      en: 'Bank Account Details with IFSC',
      hi: 'IFSC के साथ बैंक खाता विवरण'
    },
    isRequired: true,
    helpText: {
      en: 'Bank passbook or cancelled cheque',
      hi: 'बैंक पासबुक या रद्द चेक'
    }
  }
];
