import React, { createContext, useContext, useState, useEffect } from 'react';

const LanguageContext = createContext();

export const translations = {
  en: {
    // Header
    about: 'How it Works',
    login: 'Login',
    signUp: 'Apply Now',
    eligibility: 'Can I Join?',
    roadmap: 'Join Process',
    knowledge: 'Help & FAQ',
    joinNode: 'Join SFA',
    
    // Hero Section
    badge: 'Special Financial Assistance',
    heroTitle: 'Supporting Railway Staff',
    heroTitleHighlight: 'Through Every Challenge',
    heroSubtitle: 'Railway staff collectively supporting colleagues during accidents and emergencies. A trusted financial safety net built on unity, compassion, and mutual care.',
    getStarted: 'Get Started Today',
    learnMore: 'Learn More',
    
    // Features
    feature1Title: 'Collective Support',
    feature1Desc: 'A strong community standing together to create a lifelong financial support system for those in need.',
    feature2Title: 'Financial Security',
    feature2Desc: 'Quick access to funds during critical moments, ensuring peace of mind for all members.',
    feature3Title: 'Compassionate Care',
    feature3Desc: 'More than insurance, we are building a culture of caring deeply for one another.',
    
    // How It Works
    howItWorksTitle: 'How It Works',
    howItWorksSubtitle: 'Simple, transparent, and reliable.',
    step1Title: 'Register & Contribute',
    step1Desc: 'Sign up in minutes and contribute a small monthly amount to build our collective fund.',
    step2Title: 'Submit Request',
    step2Desc: 'During emergencies or accidents, submit your request with necessary documentation.',
    step3Title: 'Receive Support',
    step3Desc: 'Quick verification and approval process to ensure you get the support when you need it.',
    
    // Built for Railway Staff Section
    builtForTitle: 'Built for Railway Staff, By Railway Staff',
    builtForSubtitle: 'The SFA program is designed specifically for the unique needs of railway personnel. We understand the challenges of the job and provide timely support when it matters most.',
    emergencyResponse: '24/7 Emergency Response',
    emergencyResponseDesc: 'Round-the-clock support for urgent situations',
    secureTransparent: 'Secure & Transparent',
    secureTransparentDesc: 'Full transparency in fund management and disbursement',
    communityDriven: 'Community Driven',
    communityDrivenDesc: 'Built by railway staff, for railway staff',
    
    // Join Section
    joinTitle: 'Join the SFA Program',
    fullName: 'Full Name',
    emailAddress: 'Email Address',
    employeeId: 'Employee ID',
    registerNow: 'Register Now',
    
    // Footer
    quickLinks: 'Quick Links',
    aboutUs: 'About Us',
    howItWorks: 'How It Works',
    contact: 'Contact',
    resources: 'Resources',
    guidelines: 'Guidelines',
    termsOfService: 'Terms of Service',
    privacyPolicy: 'Privacy Policy',
    contactTitle: 'Contact',
    email: 'Email',
    phone: 'Phone',
    allRightsReserved: 'All rights reserved',
    supportingRailway: 'Supporting railway staff through collective financial assistance.',
    
    // About Page
    aboutPageTitle: 'About SFA Group',
    ourStory: 'Our Story',
    ourStoryDesc: 'Founded in 2023, SFA Group was born from a simple yet powerful idea: railway employees supporting each other through life\'s challenges. What started as a small WhatsApp group has grown into a robust mutual support network serving thousands of railway staff members across India.',
    ourMission: 'Our Mission',
    ourMissionDesc: 'To create a sustainable, transparent, and compassionate financial support system that ensures no railway employee faces emergencies alone.',
    ourVision: 'Our Vision',
    ourVisionDesc: 'A future where every railway employee has access to immediate financial assistance during critical times, backed by the collective strength of our community.',
    foundingYear: 'Founded in 2023',
    
    // Leadership
    leadership: 'Our Leadership',
    founder: 'Founder',
    cofounder: 'Co-Founder',
    founderName: 'Rajesh Kumar',
    founderRole: 'Senior Railway Officer',
    founderBio: 'With over 20 years of railway service, Rajesh envisioned a platform where railway employees could support each other during emergencies. His dedication to community welfare led to the creation of SFA Workspace.',
    cofounderName: 'Priya Sharma',
    cofounderRole: 'Railway Administrator',
    cofounderBio: 'Priya brings expertise in financial management and community organization. Her vision of transparent fund management has been instrumental in building trust within our community.',
    
    // Terms & Conditions
    termsConditions: 'Essential Terms & Conditions',
    term1: 'SFA Group operates purely as a voluntary WhatsApp-based mutual-support group.',
    term2: 'Members must provide complete details after joining and commit to helping others.',
    term3: 'Group stays in Only Admin Mode except when needed.',
    term4: 'Disputes are resolved by majority decision, not court.',
    term5: 'Lobby-wise committees manage joining and fund collection.',
    term6: 'Indiscipline may lead to immediate removal.',
    term7: 'No refunds of any contributed amount.',
    term8: 'Rules may change as needed for smooth functioning.',
    
    // Values
    ourValues: 'Our Core Values',
    value1Title: 'Unity',
    value1Desc: 'Stronger together, supporting each other through thick and thin.',
    value2Title: 'Transparency',
    value2Desc: 'Open and honest communication in all our operations.',
    value3Title: 'Compassion',
    value3Desc: 'Caring deeply for the well-being of every member.',
    value4Title: 'Trust',
    value4Desc: 'Building lasting relationships based on mutual respect.',
  },
  hi: {
    // Header
    about: 'यह कैसे काम करता है',
    login: 'लॉगिन',
    signUp: 'अभी आवेदन करें',
    eligibility: 'क्या मैं जुड़ सकता हूँ?',
    roadmap: 'जुड़ने की प्रक्रिया',
    knowledge: 'सहायता और प्रश्न',
    joinNode: 'SFA से जुड़ें',
    
    // Hero Section
    badge: 'विशेष वित्तीय सहायता',
    heroTitle: 'रेलवे कर्मचारियों का समर्थन',
    heroTitleHighlight: 'हर चुनौती में',
    heroSubtitle: 'दुर्घटनाओं और आपात स्थितियों के दौरान सहयोगियों का सामूहिक समर्थन। एकता, करुणा और आपसी देखभाल पर आधारित एक विश्वसनीय वित्तीय सुरक्षा जाल।',
    getStarted: 'आज ही शुरू करें',
    learnMore: 'और जानें',
    
    // Features
    feature1Title: 'सामूहिक समर्थन',
    feature1Desc: 'जरूरतमंदों के लिए आजीवन वित्तीय सहायता प्रणाली बनाने के लिए एक साथ खड़ा मजबूत समुदाय।',
    feature2Title: 'वित्तीय सुरक्षा',
    feature2Desc: 'महत्वपूर्ण क्षणों में धन तक त्वरित पहुंच, सभी सदस्यों के लिए मानसिक शांति सुनिश्चित करना।',
    feature3Title: 'सहानुभूतिपूर्ण देखभाल',
    feature3Desc: 'बीमा से अधिक, हम एक दूसरे की गहराई से देखभाल करने की संस्कृति का निर्माण कर रहे हैं।',
    
    // How It Works
    howItWorksTitle: 'यह कैसे काम करता है',
    howItWorksSubtitle: 'सरल, पारदर्शी और विश्वसनीय।',
    step1Title: 'पंजीकरण और योगदान',
    step1Desc: 'मिनटों में साइन अप करें और हमारे सामूहिक फंड के निर्माण के लिए एक छोटी मासिक राशि का योगदान करें।',
    step2Title: 'अनुरोध जमा करें',
    step2Desc: 'आपात स्थिति या दुर्घटनाओं के दौरान, आवश्यक दस्तावेज के साथ अपना अनुरोध जमा करें।',
    step3Title: 'सहायता प्राप्त करें',
    step3Desc: 'त्वरित सत्यापन और अनुमोदन प्रक्रिया यह सुनिश्चित करने के लिए कि आपको जरूरत पड़ने पर सहायता मिले।',
    
    // Built for Railway Staff Section
    builtForTitle: 'रेलवे कर्मचारियों के लिए, रेलवे कर्मचारियों द्वारा निर्मित',
    builtForSubtitle: 'SFA कार्यक्रम विशेष रूप से रेलवे कर्मियों की अनूठी आवश्यकताओं के लिए डिज़ाइन किया गया है। हम नौकरी की चुनौतियों को समझते हैं और जब यह सबसे अधिक मायने रखता है तो समय पर सहायता प्रदान करते हैं।',
    emergencyResponse: '24/7 आपातकालीन प्रतिक्रिया',
    emergencyResponseDesc: 'तत्काल स्थितियों के लिए चौबीसों घंटे सहायता',
    secureTransparent: 'सुरक्षित और पारदर्शी',
    secureTransparentDesc: 'फंड प्रबंधन और वितरण में पूर्ण पारदर्शिता',
    communityDriven: 'समुदाय संचालित',
    communityDrivenDesc: 'रेलवे कर्मचारियों द्वारा, रेलवे कर्मचारियों के लिए निर्मित',
    
    // Join Section
    joinTitle: 'SFA कार्यक्रम में शामिल हों',
    fullName: 'पूरा नाम',
    emailAddress: 'ईमेल पता',
    employeeId: 'कर्मचारी आईडी',
    registerNow: 'अभी पंजीकरण करें',
    
    // Footer
    quickLinks: 'त्वरित लिंक',
    aboutUs: 'हमारे बारे में',
    howItWorks: 'यह कैसे काम करता है',
    contact: 'संपर्क करें',
    resources: 'संसाधन',
    guidelines: 'दिशानिर्देश',
    termsOfService: 'सेवा की शर्तें',
    privacyPolicy: 'गोपनीयता नीति',
    contactTitle: 'संपर्क',
    email: 'ईमेल',
    phone: 'फोन',
    allRightsReserved: 'सर्वाधिकार सुरक्षित',
    supportingRailway: 'सामूहिक वित्तीय सहायता के माध्यम से रेलवे कर्मचारियों का समर्थन।',
    
    // About Page
    aboutPageTitle: 'रेलवे SFA के बारे में',
    ourStory: 'हमारी कहानी',
    ourStoryDesc: '2020 में स्थापित, रेलवे SFA समूह एक सरल लेकिन शक्तिशाली विचार से जन्मा: रेलवे कर्मचारी जीवन की चुनौतियों में एक दूसरे का समर्थन करते हैं। जो एक छोटे व्हाट्सएप समूह के रूप में शुरू हुआ, वह पूरे भारत में हजारों रेलवे कर्मचारियों की सेवा करने वाले एक मजबूत पारस्परिक सहायता नेटवर्क में विकसित हो गया है।',
    ourMission: 'हमारा मिशन',
    ourMissionDesc: 'एक स्थायी, पारदर्शी और सहानुभूतिपूर्ण वित्तीय सहायता प्रणाली बनाना जो यह सुनिश्चित करे कि कोई भी रेलवे कर्मचारी आपात स्थिति का सामना अकेले न करे।',
    ourVision: 'हमारी दृष्टि',
    ourVisionDesc: 'एक ऐसा भविष्य जहां प्रत्येक रेलवे कर्मचारी को महत्वपूर्ण समय में तत्काल वित्तीय सहायता तक पहुंच हो, हमारे समुदाय की सामूहिक शक्ति द्वारा समर्थित।',
    foundingYear: '2020 में स्थापित',
    
    // Leadership
    leadership: 'हमारा नेतृत्व',
    founder: 'संस्थापक',
    cofounder: 'सह-संस्थापक',
    founderName: 'राजेश कुमार',
    founderRole: 'वरिष्ठ रेलवे अधिकारी',
    founderBio: '20 से अधिक वर्षों की रेलवे सेवा के साथ, राजेश ने एक ऐसे मंच की कल्पना की जहां रेलवे कर्मचारी आपात स्थिति के दौरान एक दूसरे का समर्थन कर सकें। समुदाय कल्याण के प्रति उनके समर्पण ने रेलवे SFA के निर्माण का नेतृत्व किया।',
    cofounderName: 'प्रिया शर्मा',
    cofounderRole: 'रेलवे प्रशासक',
    cofounderBio: 'प्रिया वित्तीय प्रबंधन और सामुदायिक संगठन में विशेषज्ञता लाती हैं। पारदर्शी फंड प्रबंधन की उनकी दृष्टि हमारे समुदाय के भीतर विश्वास बनाने में महत्वपूर्ण रही है।',
    
    // Terms & Conditions
    termsConditions: 'आवश्यक नियम और शर्तें',
    term1: 'SFA समूह विशुद्ध रूप से एक स्वैच्छिक व्हाट्सएप-आधारित पारस्परिक-सहायता समूह के रूप में संचालित होता है।',
    term2: 'सदस्यों को शामिल होने के बाद पूर्ण विवरण प्रदान करना होगा और दूसरों की मदद करने के लिए प्रतिबद्ध होना होगा।',
    term3: 'समूह आवश्यकता पड़ने पर को छोड़कर केवल एडमिन मोड में रहता है।',
    term4: 'विवादों का समाधान बहुमत के निर्णय से होता है, न्यायालय से नहीं।',
    term5: 'लॉबी-वार समितियां शामिल होने और फंड संग्रह का प्रबंधन करती हैं।',
    term6: 'अनुशासनहीनता तत्काल हटाने का कारण बन सकती है।',
    term7: 'योगदान की गई किसी भी राशि की कोई वापसी नहीं।',
    term8: 'सुचारू कामकाज के लिए आवश्यकतानुसार नियम बदल सकते हैं।',
    
    // Values
    ourValues: 'हमारे मूल मूल्य',
    value1Title: 'एकता',
    value1Desc: 'मोटे और पतले के माध्यम से एक दूसरे का समर्थन करते हुए, एक साथ मजबूत।',
    value2Title: 'पारदर्शिता',
    value2Desc: 'हमारे सभी कार्यों में खुला और ईमानदार संचार।',
    value3Title: 'करुणा',
    value3Desc: 'प्रत्येक सदस्य की भलाई के लिए गहराई से देखभाल करना।',
    value4Title: 'विश्वास',
    value4Desc: 'आपसी सम्मान पर आधारित स्थायी संबंध बनाना।',
  }
};

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState(() => {
    return localStorage.getItem('language') || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
  }, [language]);

  const toggleLanguage = () => {
    setLanguage(prev => prev === 'en' ? 'hi' : 'en');
  };

  const t = (key) => {
    return translations[language][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, toggleLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
