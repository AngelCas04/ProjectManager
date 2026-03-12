export const pageTransition = {
  initial: { opacity: 0, y: 18 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] }
};

export const staggerParent = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.06
    }
  }
};

export const staggerItem = {
  initial: { opacity: 0, y: 18, scale: 0.985 },
  animate: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
  }
};

export const floatingCard = {
  rest: { y: 0, scale: 1 },
  hover: {
    y: -6,
    scale: 1.012,
    transition: { duration: 0.2, ease: 'easeOut' }
  }
};
