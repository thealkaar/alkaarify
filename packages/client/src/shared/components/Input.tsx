import { clsx } from 'clsx'
import { forwardRef } from 'react'
import { Label } from '@radix-ui/react-label'

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')

    return (
      <div className="w-full">
        {label && (
          <Label htmlFor={inputId} className="block text-xs font-semibold text-noir-700 dark:text-neutral-300 mb-1.5">
            {label}
          </Label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'neo-inset w-full px-4 py-2.5 text-noir-900 dark:text-pure-white placeholder-neutral-400 dark:placeholder-neutral-500',
            'focus:outline-none focus:border-crimson-500 focus:ring-2 focus:ring-crimson-500/20',
            'disabled:opacity-50 disabled:cursor-not-allowed',
            error && 'border-crimson-500 focus:border-crimson-500',
            className
          )}
          aria-invalid={error ? 'true' : 'false'}
          aria-describedby={error ? `${inputId}-error` : helperText ? `${inputId}-helper` : undefined}
          {...props}
        />
        {error && (
          <p id={`${inputId}-error`} className="mt-1.5 text-xs text-crimson-600 dark:text-crimson-400" role="alert">
            {error}
          </p>
        )}
        {helperText && !error && (
          <p id={`${inputId}-helper`} className="mt-1.5 text-xs text-neutral-500 dark:text-neutral-400">
            {helperText}
          </p>
        )}
      </div>
    )
  }
)

Input.displayName = 'Input'