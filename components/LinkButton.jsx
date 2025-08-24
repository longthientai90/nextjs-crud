'use client';

// Imports
// Next.js imports
import Link from 'next/link';
import { forwardRef } from 'react';

// LinkButton component for navigation buttons
const LinkButton = forwardRef(({ 
  children, 
  href,
  variant = 'primary', 
  size = 'md', 
  disabled = false,
  className = '',
  ...props 
}, ref) => {
  const baseClasses = 'inline-flex items-center justify-center font-semibold rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed no-underline';
  
  const variants = {
    primary: 'bg-teal-500 hover:bg-teal-600 text-white focus:ring-teal-500',
    secondary: 'bg-gray-200 hover:bg-gray-300 text-gray-800 focus:ring-gray-500',
    danger: 'bg-red-500 hover:bg-red-600 text-white focus:ring-red-500',
    ghost: 'bg-transparent hover:bg-gray-100 text-gray-600 hover:text-gray-800 focus:ring-gray-500',
    outline: 'border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 focus:ring-gray-500'
  };
  
  const sizes = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-2 text-base',
    lg: 'px-6 py-3 text-lg'
  };
  
  const linkClasses = `${baseClasses} ${variants[variant]} ${sizes[size]} ${className}`;
  
  if (disabled) {
    return (
      <span
        ref={ref}
        className={`${linkClasses} cursor-not-allowed`}
        aria-disabled="true"
        {...props}
      >
        {children}
      </span>
    );
  }

  return (
    <Link
      ref={ref}
      href={href}
      className={linkClasses}
      {...props}
    >
      {children}
    </Link>
  );
});

LinkButton.displayName = 'LinkButton';

export default LinkButton;