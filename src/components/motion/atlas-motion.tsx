"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

const fadeUp = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.22, ease: [0.22, 1, 0.36, 1] as const },
  },
};

export function FadeIn({
  className,
  children,
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={fadeUp}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export function Pressable({
  className,
  children,
  ...props
}: HTMLMotionProps<"div">) {
  return (
    <motion.div
      whileTap={{ scale: 0.96 }}
      transition={{ type: "spring", stiffness: 480, damping: 32 }}
      className={cn(className)}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export const atlasSpring = {
  type: "spring" as const,
  stiffness: 420,
  damping: 32,
};
