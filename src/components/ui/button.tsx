import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva, type VariantProps } from 'class-variance-authority';

import { cn } from '@/lib/utils';

/**
 * 简约按钮：所有变体复用 globals.css 中的 .btn-min 规范，
 * 无渐变 / 投影 / 边框光晕，只保留 hover / active / focus-visible / disabled 状态。
 */
const buttonVariants = cva('btn-min', {
  variants: {
    variant: {
      default: 'btn-min-primary',
      primary: 'btn-min-primary',
      destructive:
        'border-destructive/30 bg-destructive text-destructive-foreground hover:bg-destructive/90',
      outline: 'btn-min-secondary',
      secondary: 'btn-min-secondary',
      ghost: 'btn-min-ghost',
      link: 'btn-min-ghost min-h-0 px-0 underline-offset-4 hover:bg-transparent hover:underline',
    },
    size: {
      default: '',
      sm: 'btn-min-sm',
      lg: 'px-5 text-base',
      icon: 'btn-min-icon',
    },
  },
  defaultVariants: {
    variant: 'default',
    size: 'default',
  },
});

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : 'button';
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = 'Button';

export { Button, buttonVariants };
