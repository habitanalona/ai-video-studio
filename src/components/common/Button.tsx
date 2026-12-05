import React from 'react';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'pro' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  isLoading = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  style,
  ...rest
}) => {
  const variantClass =
    variant === 'primary'
      ? 'btn-primary'
      : variant === 'pro'
      ? 'btn-pro'
      : variant === 'secondary'
      ? 'btn-secondary'
      : '';

  const sizeStyles: React.CSSProperties =
    size === 'sm'
      ? { padding: '0.4rem 0.75rem', fontSize: '0.8rem' }
      : size === 'lg'
      ? { padding: '0.8rem 1.4rem', fontSize: '1rem' }
      : {};

  const ghostStyles: React.CSSProperties =
    variant === 'ghost'
      ? {
          background: 'transparent',
          color: 'var(--text-secondary, #94a3b8)',
          border: '1px solid transparent',
        }
      : {};

  return (
    <button
      className={`${variantClass} ${className}`.trim()}
      disabled={disabled || isLoading}
      style={{ ...ghostStyles, ...sizeStyles, ...style }}
      {...rest}
    >
      {isLoading ? (
        <Loader2 size={16} className="animate-spin" />
      ) : (
        leftIcon && <span style={{ display: 'inline-flex' }}>{leftIcon}</span>
      )}
      <span>{children}</span>
      {!isLoading && rightIcon && (
        <span style={{ display: 'inline-flex' }}>{rightIcon}</span>
      )}
    </button>
  );
};
