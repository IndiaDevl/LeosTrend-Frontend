import { motion, useReducedMotion } from "framer-motion";

/**
 * PageTransition
 * Wraps page content with a smooth fade + gentle upward slide.
 *
 * Receives `pageKey` (typically the pathname) so React treats
 * each route as a distinct element and re-runs the animation
 * every time the route changes.
 */
function PageTransition({ pageKey, children }) {
  const reduce = useReducedMotion();
  return (
    <motion.div
      key={pageKey}
      initial={reduce ? { opacity: 0 } : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{
        duration: reduce ? 0.15 : 0.28,
        ease: "easeOut",
      }}
      style={{ width: "100%" }}
    >
      {children}
    </motion.div>
  );
}

export default PageTransition;
