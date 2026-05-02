import { motion, AnimatePresence } from "framer-motion";

/* ------------------- Create Announcement Overlay ------------------- */
export default function AttachOverlay(Component) {
  return function WrappedComponent({ onClose, ...props }) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/40 flex justify-center items-start overflow-y-auto p-4 py-8 md:py-20"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-4xl mb-20"
        >
          <div className="relative bg-white rounded-sm shadow-2xl overflow-hidden border border-slate-100">
            <button
              onClick={onClose}
              className="absolute top-6 right-6 z-[60] w-10 h-10 flex items-center justify-center rounded-full bg-black/20 hover:bg-black/40 text-white border border-white/20 backdrop-blur-md transition-all cursor-pointer group"
            >
              <svg className="w-5 h-5 group-hover:scale-110 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12"></path></svg>
            </button>
            <Component onSuccess={onClose} {...props} />
          </div>
        </motion.div>
      </motion.div>
    );
  };
}
