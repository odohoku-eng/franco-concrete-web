import { motion } from 'framer-motion';
import type { ReactNode } from 'react';

const SETTLE_EASE = [0.16, 1, 0.3, 1] as const;

export function RevealBlock({
  children,
  delay = 0,
  className = '',
  yOffset = 22,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
  yOffset?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.55, delay, ease: SETTLE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ImageRevealFrame({
  src,
  alt,
  className = '',
  imgClassName = '',
  fallbackTitle,
  aspectClassName = 'aspect-[4/3]',
}: {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  fallbackTitle: string;
  aspectClassName?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.985 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true, amount: 'some' }}
      transition={{ duration: 0.6, ease: SETTLE_EASE }}
      className={`relative overflow-hidden bg-[#0F3175] ${aspectClassName} ${className}`}
    >
      <div
        className="absolute inset-0 flex items-center justify-center bg-[#0F3175] text-[#94A3B8] px-6 text-center text-sm"
        aria-hidden="true"
      >
        <span className="font-display tracking-wide uppercase text-base opacity-60">
          {fallbackTitle}
        </span>
      </div>
      <img
        src={src}
        alt={alt}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={(e) => {
          e.currentTarget.style.opacity = '0';
        }}
        className={`relative z-10 h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04] ${imgClassName}`}
      />
    </motion.div>
  );
}
