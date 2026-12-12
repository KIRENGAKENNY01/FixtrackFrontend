import Link from 'next/link';
import type { LinkProps } from 'next/link';
import { buttonStyling, type ButtonSize, type ButtonVariant } from './button';

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
  children: React.ReactNode;
}

/**
 * A link that looks like a button. Separate from Button so no interactive
 * element is ever nested inside another.
 */
export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  children,
  ...props
}: ButtonLinkProps) {
  return (
    <Link className={buttonStyling({ variant, size, className })} {...props}>
      {children}
    </Link>
  );
}
