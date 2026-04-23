import { motion } from 'motion/react';
import Logo from './Logo';

export default function LoadingScreen() {
  return (
    <div className="fixed inset-0 flex items-center justify-center bg-background z-50">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ 
          opacity: [0.6, 1, 0.6],
          scale: [0.98, 1, 0.98]
        }}
        transition={{ 
          duration: 2,
          repeat: Infinity,
          ease: "easeInOut"
        }}
        className="relative"
      >
        <Logo size="xl" />
      </motion.div>
    </div>
  );
}
