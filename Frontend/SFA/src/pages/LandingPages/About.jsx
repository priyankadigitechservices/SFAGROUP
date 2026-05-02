import React from "react";
import { useLanguage } from "../../contexts/LanguageContext";
import {
  Users,
  Target,
  Eye,
  Heart,
  Shield,
  Lightbulb,
  CheckCircle,
  Calendar,
  Zap,
  ShieldCheck,
  Activity,
  Award
} from "lucide-react";
import { motion } from "framer-motion";

const AboutPage = () => {
  const { t } = useLanguage();

  const founders = [
    { name: "Mr. Dambar Singh", role: "LP/TKD/DLI/NR", img: "DambarSingh.jpg", badge: t("founder") },
    { name: "Mr. Kamlesh Kumar", role: "LPG, SSB", img: "Kamlesh.jpg", badge: t("founder") },
    { name: "Mr. Shahid Hussain", role: "LPG, TKD", img: "Shahid.jpg", badge: t("founder") },
    { name: "Mr. Jitender Kumar", role: "LPG, SSB", img: "Jitender.jpg", badge: t("cofounder"), color: "orange" },
    { name: "Mr. Pramod Kumar", role: "LPP, DLI", img: "pramod.jpg", badge: t("cofounder"), color: "orange" },
    { name: "Mr. R K Meena", role: "LPG, TKD", img: "meena.jpg", badge: t("cofounder"), color: "orange" }
  ];

  return (
    <div className="min-h-screen bg-[#FDFDFF] w-full selection:bg-slate-900 selection:text-white">
      {/* Premium Hero Header */}
      <section className="relative bg-slate-900 overflow-hidden py-32 md:py-48">
        <div className="absolute inset-0 overflow-hidden">
             <div className="absolute top-0 right-0 w-[1000px] h-[1000px] bg-blue-500/10 rounded-full blur-[120px] -mr-96 -mt-96" />
             <div className="absolute bottom-0 left-0 w-[800px] h-[800px] bg-orange-500/10 rounded-full blur-[120px] -ml-72 -mb-72" />
        </div>
        <div className="relative max-w-7xl mx-auto px-6 text-center">
            <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="inline-flex items-center gap-3 px-6 py-2 bg-white/5 border border-white/10 rounded-full mb-10 backdrop-blur-xl"
            >
                <Award className="w-4 h-4 text-orange-500" />
                <span className="text-[10px] font-black uppercase tracking-[0.4em] text-slate-400">Railway Staff Guidelines v.1.0</span>
            </motion.div>
            <h1 className="text-6xl md:text-9xl font-black text-white italic uppercase tracking-tighter leading-none mb-10">
                How we <span className="text-orange-500">Help</span>
            </h1>
            <div className="flex items-center justify-center gap-4 text-slate-400">
                <Calendar className="w-5 h-5 text-orange-500" />
                <p className="text-xl font-black italic uppercase tracking-widest">{t("foundingYear")}</p>
            </div>
        </div>
      </section>

      {/* Narrative Section - Our Story */}
      <section className="py-32 px-6 lg:px-10 -mt-20 relative z-10">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-20 items-center">
            <motion.div
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
            >
              <div className="flex items-center gap-3 mb-6">
                  <div className="w-10 h-1 text-orange-500 bg-orange-500 rounded-full" />
                  <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400">Chronicle</span>
              </div>
              <h2 className="text-5xl md:text-6xl font-black text-slate-900 mb-10 uppercase tracking-tighter italic leading-none">
                The <span className="text-orange-500">Genesis</span> Narrative
              </h2>
              <p className="text-xl text-slate-500 font-medium leading-relaxed mb-12">
                {t("ourStoryDesc")}
              </p>

              {/* Data Matrix */}
              <div className="grid grid-cols-2 gap-6">
                <div className="bg-white p-10 rounded-[3rem] shadow-2xl shadow-slate-200 border border-slate-50">
                  <Activity className="w-6 h-6 text-orange-500 mb-4" />
                  <div className="text-4xl font-black text-slate-900 mb-2 italic">2+</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-400">Years Operational</div>
                </div>
                <div className="bg-slate-900 p-10 rounded-[3rem] shadow-2xl shadow-slate-200 border-none relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-20 h-20 bg-orange-500/10 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
                  <Users className="w-6 h-6 text-orange-500 mb-4" />
                  <div className="text-4xl font-black text-white mb-2 italic">3K+</div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-slate-500">Active Members</div>
                </div>
              </div>
            </motion.div>

            <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                className="relative group"
            >
              <div className="bg-white rounded-[4rem] p-4 shadow-2xl shadow-slate-200 border border-slate-50">
                  <div className="bg-slate-50 rounded-[3.5rem] p-12 h-[500px] flex items-center justify-center relative overflow-hidden group-hover:bg-slate-900 transition-colors duration-700">
                    <Users className="w-48 h-48 text-slate-200 group-hover:text-orange-500/20 transition-all duration-700 rotate-12 group-hover:rotate-0" />
                    <div className="absolute inset-0 bg-gradient-to-br from-orange-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Strategic Nodes - Mission & Vision */}
      <section className="py-32 px-6 lg:px-10 bg-slate-900 relative overflow-hidden">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] opacity-10" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid md:grid-cols-2 gap-10">
            {/* Objective Node */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-white/5 backdrop-blur-xl border border-white/10 p-12 md:p-16 rounded-[4rem] hover:bg-white/10 transition-all group"
            >
              <div className="w-20 h-20 bg-orange-500/10 rounded-3xl flex items-center justify-center mb-10 group-hover:rotate-6 transition-transform">
                <Target className="w-10 h-10 text-orange-500" />
              </div>
              <h3 className="text-4xl font-black text-white mb-6 uppercase tracking-tighter italic">
                {t("ourMission")}
              </h3>
              <p className="text-slate-400 text-lg font-medium leading-relaxed italic">
                {t("ourMissionDesc")}
              </p>
            </motion.div>

            {/* Vision Node */}
            <motion.div 
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
                className="bg-orange-500 p-12 md:p-16 rounded-[4rem] group"
            >
              <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mb-10 group-hover:-rotate-6 transition-transform">
                <Eye className="w-10 h-10 text-white" />
              </div>
              <h3 className="text-4xl font-black text-white mb-6 uppercase tracking-tighter italic">
                {t("ourVision")}
              </h3>
              <p className="text-orange-100 text-lg font-medium leading-relaxed italic">
                {t("ourVisionDesc")}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Governing Faculty - Leadership */}
      <section className="py-32 px-6 lg:px-10">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-24">
             <span className="text-[10px] font-black uppercase tracking-[0.5em] text-slate-400 mb-6 block">Our Team</span>
             <h2 className="text-5xl md:text-7xl font-black text-slate-900 uppercase tracking-tighter italic mb-6">
                Meet our <span className="text-orange-500">Founders</span>
             </h2>
             <p className="text-slate-500 font-medium text-xl max-w-2xl mx-auto italic">
                The dedicated team working to provide a financial safety net for all railway staff.
             </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
            {founders.map((founder, i) => (
                <motion.div 
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    key={i} 
                    className="bg-white rounded-[3.5rem] p-10 shadow-xl shadow-slate-100 border border-slate-50 text-center group hover:bg-slate-900 transition-all duration-700"
                >
                    <div className="relative inline-block mb-10">
                        <div className={`w-40 h-40 rounded-[2.5rem] overflow-hidden border-4 ${founder.color === 'orange' ? 'border-orange-500' : 'border-slate-900'} shadow-2xl relative grayscale group-hover:grayscale-0 transition-all duration-700`}>
                            <img
                                src={founder.img}
                                alt={founder.name}
                                className="w-full h-full object-cover"
                            />
                        </div>
                        <div className={`absolute -bottom-4 left-1/2 -translate-x-1/2 ${founder.color === 'orange' ? 'bg-orange-500' : 'bg-slate-900'} text-white px-6 py-2 rounded-2xl text-[9px] font-black uppercase tracking-widest shadow-xl whitespace-nowrap`}>
                            {founder.badge}
                        </div>
                    </div>
                    <h3 className="text-2xl font-black text-slate-900 mb-2 uppercase tracking-tight italic group-hover:text-white transition-colors">{founder.name}</h3>
                    <p className={`${founder.color === 'orange' ? 'text-orange-500' : 'text-slate-400'} font-black text-[10px] uppercase tracking-[0.2em] mb-6 italic`}>{founder.role}</p>
                    <div className="h-1 w-12 bg-slate-100 rounded-full mx-auto group-hover:bg-orange-500 transition-colors" />
                </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Values Matrix */}
      <section className="py-32 px-6 lg:px-10 bg-slate-50">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-5xl md:text-6xl font-black text-slate-900 mb-24 uppercase tracking-tighter italic">
            Our Core <span className="text-orange-500">Values</span>
          </h2>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
                { title: t("value1Title"), desc: t("value1Desc"), icon: Users, color: "blue" },
                { title: t("value2Title"), desc: t("value2Desc"), icon: Eye, color: "emerald" },
                { title: t("value3Title"), desc: t("value3Desc"), icon: Heart, color: "rose" },
                { title: t("value4Title"), desc: t("value4Desc"), icon: Shield, color: "orange" }
            ].map((v, i) => (
                <div key={i} className="bg-white p-10 rounded-[3.5rem] shadow-xl shadow-slate-200/50 border border-slate-50 group hover:bg-slate-900 transition-all duration-700">
                    <div className="w-20 h-20 bg-slate-50 rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:bg-white/10 transition-colors duration-700">
                        <v.icon className={`w-8 h-8 ${i === 3 ? 'text-orange-500' : 'text-slate-400'} group-hover:scale-110 transition-transform`} />
                    </div>
                    <h3 className="text-xl font-black text-slate-900 mb-4 uppercase tracking-tight italic group-hover:text-white">{v.title}</h3>
                    <p className="text-slate-500 text-sm font-medium leading-relaxed italic group-hover:text-slate-400">{v.desc}</p>
                </div>
            ))}
          </div>
        </div>
      </section>

      {/* Institutional Protocols - Terms & Conditions */}
      <section className="py-32 px-6 lg:px-10">
        <div className="max-w-5xl mx-auto">
          <div className="bg-white rounded-[4rem] shadow-2xl shadow-slate-200 border border-slate-50 p-12 md:p-24 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-10">
                 <ShieldCheck className="w-24 h-24 text-slate-50" />
            </div>
            <div className="flex items-center gap-6 mb-16 relative z-10">
              <div className="w-16 h-16 bg-orange-500 rounded-3xl flex items-center justify-center shadow-xl shadow-orange-500/20">
                <Lightbulb className="w-8 h-8 text-white" />
              </div>
              <h2 className="text-4xl md:text-5xl font-black text-slate-900 uppercase tracking-tighter italic">
                How SFA <span className="text-orange-500">Works</span>
              </h2>
            </div>

            <div className="space-y-6 relative z-10">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((num) => (
                <div
                  key={num}
                  className="flex items-start gap-6 p-8 bg-slate-50 rounded-[2rem] hover:bg-slate-900 group transition-all duration-500"
                >
                  <CheckCircle className="w-6 h-6 text-orange-500 flex-shrink-0 mt-1" />
                  <p className="text-slate-600 font-medium text-lg leading-relaxed italic group-hover:text-white transition-colors">
                    {t(`term${num}`)}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-16 p-10 bg-slate-900 rounded-[3rem] relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/10 rounded-full blur-3xl -mr-16 -mt-16" />
              <p className="text-[10px] font-black uppercase tracking-[0.4em] text-orange-500 mb-4 block">Important Agreement</p>
              <p className="text-white text-lg font-medium leading-relaxed italic opacity-80">
                "By joining SFA, you agree to follow our community rules and help your fellow members during their time of need."
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Initiation */}
      <section className="py-32 px-6 lg:px-10 bg-slate-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-orange-500/10 to-transparent" />
        <div className="max-w-4xl mx-auto text-center relative z-10">
            <div className="w-20 h-20 bg-white/5 border border-white/10 rounded-[2rem] flex items-center justify-center mb-10 mx-auto backdrop-blur-xl">
                <Zap className="w-8 h-8 text-orange-500" />
            </div>
          <h2 className="text-5xl md:text-7xl font-black mb-8 uppercase tracking-tighter italic leading-none">
            Ready to <span className="text-orange-500">Join SFA?</span>
          </h2>
          <p className="text-xl md:text-2xl text-slate-400 mb-14 font-medium italic">
            Become part of a strong community of railway staff. Apply now and secure your future.
          </p>
          <button className="px-16 py-7 bg-orange-500 text-white rounded-[2rem] hover:bg-orange-600 transition-all font-black uppercase tracking-[0.3em] text-xs shadow-2xl shadow-orange-500/30 hover:scale-105 active:scale-95">
            {t("getStarted")}
          </button>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
