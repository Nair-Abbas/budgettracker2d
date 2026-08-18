'use client';

import { useEffect, useRef } from 'react';
import { useInView, useMotionValue, useSpring } from 'framer-motion';

export default function NumberTicker({
  value,
  duration = 1000,
  className = '',
  prefix = '',
  formatNumber = true,
}: {
  value: number;
  duration?: number;
  className?: string;
  prefix?: string;
  formatNumber?: boolean;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    damping: 60,
    stiffness: 100,
  });
  const isInView = useInView(ref, { once: true, margin: "0px" });

  useEffect(() => {
    if (isInView) {
      motionValue.set(value);
    }
  }, [motionValue, isInView, value]);

  useEffect(() => {
    const unsubscribe = springValue.on("change", (latest) => {
      if (ref.current) {
        const formatted = formatNumber 
          ? Intl.NumberFormat("en-US", {
              minimumFractionDigits: 0,
              maximumFractionDigits: 2,
            }).format(Number(latest.toFixed(2)))
          : latest.toFixed(2);
        ref.current.textContent = `${prefix}${formatted}`;
      }
    });
    return () => unsubscribe();
  }, [springValue, prefix, formatNumber]);

  return <span ref={ref} className={className} />;
}
