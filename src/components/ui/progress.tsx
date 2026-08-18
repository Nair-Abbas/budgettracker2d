'use client';

import * as React from 'react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value?: number;
}

const Progress = React.forwardRef<HTMLDivElement, ProgressProps>(
  ({ className, value = 0, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'relative h-4 w-full overflow-hidden rounded-full bg-emerald-500/10',
          className
        )}
        {...props}
      >
        <motion.div
          className="h-full w-full flex-1 bg-emerald-500 transition-all"
          initial={{ x: '-100%' }}
          animate={{ x: `-${100 - (value || 0)}%` }}
          transition={{ duration: 0.5, ease: 'easeInOut' }}
        />
      </div>
    );
  }
);
Progress.displayName = 'Progress';

export { Progress };
