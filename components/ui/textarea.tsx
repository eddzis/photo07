import * as React from 'react'; import { cn } from '@/lib/utils'
export interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {}
const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(({ className, ...props }, ref) => (<textarea className={cn('flex min-h-[60px] w-full rounded-2xl border px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black', className)} ref={ref} {...props} />))
Textarea.displayName = 'Textarea'; export { Textarea }