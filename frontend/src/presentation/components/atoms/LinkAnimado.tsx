import type { ComponentProps } from "react";
import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { MOLA } from "@/presentation/utils/movimento";

const MotionLink = motion.create(Link);

export function LinkAnimado(props: ComponentProps<typeof MotionLink>) {
  return <MotionLink whileTap={{ scale: 0.98 }} transition={MOLA} {...props} />;
}
