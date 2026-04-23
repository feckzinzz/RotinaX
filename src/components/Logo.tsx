import { motion } from 'motion/react';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
}

export default function Logo({ className = "", size = 'md' }: LogoProps) {
  const sizes = {
    sm: 'w-8 h-8',
    md: 'w-16 h-16',
    lg: 'w-32 h-32',
    xl: 'w-48 h-48'
  };

  return (
    <div className={`${sizes[size]} ${className} relative flex items-center justify-center`}>
      <motion.svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8 }}
      >
        {/* Growth Bars - Fixed Color (Emerald) */}
        <motion.rect 
          x="10" y="55" width="10" height="20" rx="2" fill="#10B981" 
          initial={{ scaleY: 0, originY: "75px" }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
        />
        <motion.rect 
          x="25" y="40" width="10" height="35" rx="2" fill="#10B981" 
          initial={{ scaleY: 0, originY: "75px" }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
        />
        <motion.rect 
          x="40" y="25" width="10" height="50" rx="2" fill="#10B981" 
          initial={{ scaleY: 0, originY: "75px" }}
          animate={{ scaleY: 1 }}
          transition={{ delay: 0.6, duration: 0.5 }}
        />

        {/* New Bold Money Symbol (R$) representing Brazilian Real style or just a distinctive Currency symbol */}
        <motion.path
          d="M60 40 C 60 30, 90 30, 90 45 C 90 60, 60 60, 60 75 C 60 90, 90 90, 90 80 M75 25 L75 95"
          stroke="#10B981"
          strokeWidth="10"
          strokeLinecap="round"
          strokeLinejoin="round"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ delay: 0.8, duration: 0.8 }}
        />
      </motion.svg>
    </div>
  );
}
