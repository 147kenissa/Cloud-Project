import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import clsx from 'clsx';

interface EmptyStateProps {
  icon: LucideIcon;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  color?: 'primary' | 'pink' | 'purple' | 'red' | 'default';
}

export function EmptyState({ 
  icon: Icon, 
  title, 
  description, 
  actionLabel, 
  onAction,
  color = 'default'
}: EmptyStateProps) {
  const colorMap = {
    primary: "text-primary border-primary/20 bg-primary/10",
    pink: "text-pink-500 border-pink-500/20 bg-pink-500/10",
    purple: "text-purple-500 border-purple-500/20 bg-purple-500/10",
    red: "text-red-500 border-red-500/20 bg-red-500/10",
    default: "text-foreground/40 border-foreground/20 bg-foreground/5",
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center py-24 text-center max-w-md mx-auto"
    >
      <div className={clsx(
        "w-28 h-28 mb-8 rounded-full flex items-center justify-center relative",
        "before:absolute before:inset-0 before:rounded-full before:border-2 before:border-dashed before:animate-[spin_10s_linear_infinite]",
        colorMap[color]
      )}>
        <Icon size={48} strokeWidth={1.5} />
      </div>
      <h3 className="text-2xl font-bold mb-3 tracking-tight">{title}</h3>
      <p className="text-foreground/60 leading-relaxed mb-8">
        {description}
      </p>
      
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className={clsx(
            "px-6 py-2.5 rounded-xl font-medium transition-all duration-300 hover:shadow-lg active:scale-95",
            color === 'default' 
              ? "bg-primary text-primary-foreground hover:shadow-primary/30"
              : colorMap[color].split(' ')[2] + " hover:opacity-80" // Use the bg utility
          )}
        >
          {actionLabel}
        </button>
      )}
    </motion.div>
  );
}
