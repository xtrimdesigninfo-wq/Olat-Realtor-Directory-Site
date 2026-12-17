import * as React from 'react';
import { cn } from '../../lib/utils';

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement>
>(({ className, ...props }, ref) => (
  <input
    ref={ref}
    className={cn(
      'w-full h-11 rounded-[10px] border border-[#E2DACC] bg-white px-3.5 text-[15px] text-[#1C2420] placeholder:text-[#5E6B64]/75 transition-colors focus:border-[#0F3D2E] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#EDE3D1]/40',
      className
    )}
    {...props}
  />
));
Input.displayName = 'Input';

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement>
>(({ className, children, ...props }, ref) => (
  <select
    ref={ref}
    className={cn(
      'w-full h-11 rounded-[10px] border border-[#E2DACC] bg-white px-3.5 text-[15px] text-[#1C2420] transition-colors focus:border-[#0F3D2E] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#EDE3D1]/40',
      className
    )}
    {...props}
  >
    {children}
  </select>
));
Select.displayName = 'Select';

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(({ className, ...props }, ref) => (
  <textarea
    ref={ref}
    className={cn(
      'w-full min-h-[110px] rounded-[10px] border border-[#E2DACC] bg-white p-3.5 text-[15px] text-[#1C2420] placeholder:text-[#5E6B64]/75 transition-colors focus:border-[#0F3D2E] focus:outline-none disabled:cursor-not-allowed disabled:bg-[#EDE3D1]/40',
      className
    )}
    {...props}
  />
));
Textarea.displayName = 'Textarea';
