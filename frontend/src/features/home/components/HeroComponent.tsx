import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';

type HeroVariant = 'split' | 'centered';

interface ButtonProps {
  label: string;
  to?: string;
  href?: string;
  onClick?: () => void;
}

interface HeroSectionProps {
  variant?: HeroVariant;
  badge?: string;
  title: string;
  description: string;
  image?: string;
  imagePosition?: 'left' | 'right';
  children?: ReactNode;
  primaryButton?: ButtonProps;
  secondaryButton?: ButtonProps;
}

// 3. Componente auxiliar declarado FUERA del componente principal para cumplir con React Fast Refresh / reglas de hooks
interface RenderButtonProps {
  button: ButtonProps;
  className: string;
}

function RenderButton({ button, className }: RenderButtonProps) {
  if (button.to) {
    return (
      <Link to={button.to} onClick={button.onClick} className={className}>
        {button.label}
      </Link>
    );
  }
  
  if (button.href) {
    return (
      <a href={button.href} target="_blank" rel="noopener noreferrer" onClick={button.onClick} className={className}>
        {button.label}
      </a>
    );
  }

  return (
    <button onClick={button.onClick} className={className}>
      {button.label}
    </button>
  );
}

export default function HeroSection({
  variant = 'split',
  badge,
  title,
  description,
  image,
  imagePosition = 'right',
  children,
  primaryButton,
  secondaryButton,
}: HeroSectionProps) {
  
  const containerVariants: Variants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: {
      opacity: 0,
      y: 30,
    },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.6,
        ease: 'easeOut',
      },
    },
  };

  const HeroContent = (
    <div
      className={`flex flex-col ${
        variant === 'centered'
          ? 'items-center text-center mx-auto text-black'
          : 'items-center md:items-start text-center text-black md:text-left'
      }`}
    >
      {badge && (
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-center justify-center p-1.5 rounded-full border border-slate-300 text-slate-700 text-xs bg-white/80 backdrop-blur-sm shadow-sm"
        >
          <p className="-translate-x-2 pr-2 pl-4 font-medium">{badge}</p>
        </motion.div>
      )}

      <motion.h1
        variants={itemVariants}
        className="text-5xl md:text-6xl font-semibold leading-tight mt-6 max-w-3xl"
      >
        {title}
      </motion.h1>

      <motion.p
        variants={itemVariants}
        className="text-slate-800 mt-5 max-w-2xl leading-relaxed"
      >
        {description}
      </motion.p>

      {(primaryButton || secondaryButton) && (
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap justify-center md:justify-start gap-4 mt-8"
        >
          {primaryButton && (
            <RenderButton 
              button={primaryButton} 
              className="inline-flex items-center justify-center bg-slate-900 hover:bg-slate-800 text-white font-medium px-7 h-11 rounded-md transition active:scale-95 cursor-pointer"
            />
          )}

          {secondaryButton && (
            <RenderButton 
              button={secondaryButton} 
              className="inline-flex items-center justify-center border border-slate-300 bg-white hover:bg-slate-50 px-7 h-11 rounded-md font-medium text-slate-700 transition active:scale-95 cursor-pointer"
            />
          )}
        </motion.div>
      )}
    </div>
  );

  return (
    <section className="relative overflow-hidden py-15 px-4 md:px-16 lg:px-24 xl:px-32">
      {/* Background SVG */}
      <svg className="absolute inset-0 -z-10 w-full h-full" viewBox="0 0 1440 720" fill="none">
        <path stroke="#E2E8F0" d="M-15.227 702.342H1439.7" />
        <circle cx="711.819" cy="372.562" r="308.334" stroke="#E2E8F0" />
        <circle cx="16.942" cy="20.834" r="308.334" stroke="#E2E8F0" />
        <path stroke="#E2E8F0" d="M-15.227 573.66H1439.7M-15.227 164.029H1439.7" />
        <circle cx="782.595" cy="411.166" r="308.334" stroke="#E2E8F0" />
      </svg>

      <motion.div
        variants={containerVariants}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="max-w-7xl mx-auto"
      >
        {/* CENTERED */}
        {variant === 'centered' && (
          <div className="flex flex-col items-center justify-center">
            {HeroContent}
            {(image || children) && (
              <motion.div variants={itemVariants} className="mt-14 w-full max-w-5xl">
                {children ? children : <img src={image} alt={title} className="w-full h-auto" />}
              </motion.div>
            )}
          </div>
        )}

        {/* SPLIT */}
        {variant === 'split' && (
          <div
            className={`flex flex-col gap-16 items-center justify-between md:flex-row ${
              imagePosition === 'left' ? 'md:flex-row-reverse' : ''
            }`}
          >
            <div className="flex-1">{HeroContent}</div>
            {(image || children) && (
              <motion.div variants={itemVariants} className="flex-1 flex justify-center">
                {children ? (
                  children
                ) : (
                  <img
                    src={image}
                    alt={title}
                    className="w-full max-w-md lg:max-w-lg h-auto drop-shadow-[0_20px_40px_rgba(0,0,0,0.08)]"
                  />
                )}
              </motion.div>
            )}
          </div>
        )}
      </motion.div>
    </section>
  );
}