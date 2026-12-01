import { motion, useReducedMotion, type Variants } from 'motion/react';

interface SectionRevealHeadingProps {
  eyebrow: string;
  heading: string;
  eyebrowClassName?: string;
  headingClassName?: string;
  className?: string;
}

const eyebrowVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 40,
    filter: 'blur(4px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.7,
      ease: 'easeOut',
      delay: 0,
    },
  },
};

const headingVariants: Variants = {
  hidden: {
    opacity: 0,
    y: 40,
    filter: 'blur(4px)',
  },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: {
      duration: 0.7,
      ease: 'easeOut',
      delay: 0.1,
    },
  },
};

export function SectionRevealHeading({
  eyebrow,
  heading,
  eyebrowClassName = 'text-[10px] font-semibold tracking-[0.22em] uppercase text-[#C59B3E]',
  headingClassName = 'mt-1 font-serif text-3xl sm:text-4xl font-semibold text-[#4A0E14]',
  className,
}: SectionRevealHeadingProps) {
  const prefersReducedMotion = useReducedMotion();

  if (prefersReducedMotion) {
    return (
      <div className={className}>
        <p className={eyebrowClassName}>{eyebrow}</p>
        <h2 className={headingClassName}>{heading}</h2>
      </div>
    );
  }

  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.4 }}
    >
      <motion.p variants={eyebrowVariants} className={eyebrowClassName}>
        {eyebrow}
      </motion.p>
      <motion.h2 variants={headingVariants} className={headingClassName}>
        {heading}
      </motion.h2>
    </motion.div>
  );
}
