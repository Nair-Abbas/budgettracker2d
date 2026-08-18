'use client';

import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { X } from 'lucide-react';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: React.ReactNode;
}

const DialogContext = React.createContext<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
}>({
  open: false,
  onOpenChange: () => {},
});

export const Dialog: React.FC<DialogProps> = ({ open, onOpenChange, children }) => {
  return (
    <DialogContext.Provider value={{ open, onOpenChange }}>
      <AnimatePresence>
        {open && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-md"
              onClick={() => onOpenChange(false)}
            />
            {children}
          </div>
        )}
      </AnimatePresence>
    </DialogContext.Provider>
  );
};

export const DialogContent = ({ className, children }: { className?: string; children: React.ReactNode }) => {
  const { onOpenChange } = React.useContext(DialogContext);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95, y: 15 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95, y: 15 }}
      transition={{ type: 'spring', damping: 25, stiffness: 350 }}
      className={cn(
        'relative z-50 grid w-full max-w-lg gap-4 rounded-2xl p-6 shadow-2xl',
        'border border-[var(--border-strong)] bg-[var(--bg-card)] text-[var(--text-main)]',
        'max-h-[90vh] overflow-y-auto',
        className
      )}
      style={{
        boxShadow: 'var(--card-shadow), 0 0 30px rgba(0,0,0,0.4)',
      }}
    >
      <button
        type="button"
        onClick={() => onOpenChange(false)}
        className="absolute right-4 top-4 p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] transition-colors border border-[var(--border-subtle)]"
        aria-label="Close dialog"
      >
        <X className="h-4 w-4" />
      </button>
      {children}
    </motion.div>
  );
};

export const DialogHeader = ({
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn('flex flex-col space-y-1.5 text-left pr-8', className)}
    {...props}
  />
);
DialogHeader.displayName = 'DialogHeader';

export const DialogTitle = React.forwardRef<
  HTMLParagraphElement,
  React.HTMLAttributes<HTMLHeadingElement>
>(({ className, ...props }, ref) => (
  <h2
    ref={ref}
    className={cn('text-xl font-bold tracking-tight text-[var(--text-main)]', className)}
    {...props}
  />
));
DialogTitle.displayName = 'DialogTitle';

export const DialogClose = () => {
  const { onOpenChange } = React.useContext(DialogContext);
  return (
    <button
      onClick={() => onOpenChange(false)}
      className="absolute right-4 top-4 p-2 rounded-xl text-[var(--text-muted)] hover:text-[var(--text-main)] hover:bg-[var(--bg-hover)] transition-colors border border-[var(--border-subtle)]"
    >
      <X className="h-4 w-4" />
      <span className="sr-only">Close</span>
    </button>
  );
};
