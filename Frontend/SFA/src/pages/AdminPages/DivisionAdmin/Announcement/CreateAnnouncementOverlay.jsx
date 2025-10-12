import { motion, AnimatePresence } from "framer-motion";

/* ------------------- Create Announcement Overlay ------------------- */
export default function AttachOverlay(Component) {
  return function WrappedComponent({ onClose, ...props }) {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 bg-black/40 flex justify-center items-center p-4"
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.95, opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full max-w-3xl"
        >
          <div className="relative bg-white rounded-2xl shadow-lg">
            <button
              onClick={onClose}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
              ✕
            </button>
            <Component onSuccess={onClose} {...props} />
          </div>
        </motion.div>
      </motion.div>
    );
  };
}
