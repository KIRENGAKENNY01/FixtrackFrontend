import Image from 'next/image';
import { cn } from '@/lib/utils';

/**
 * FixTrack brand mark. The supplied icon already carries the dark tile and
 * neon-lime border, so it is shown as-is; the wordmark asset is available at
 * /fixtrack-wordmark.webp for wide placements.
 */
export function Logo({
  size = 32,
  withText = true,
  className,
  textClassName,
}: {
  size?: number;
  withText?: boolean;
  className?: string;
  textClassName?: string;
}) {
  return (
    <span className={cn('flex items-center gap-2.5', className)}>
      <Image
        src="/fixtrack-logo.webp"
        alt="FixTrack"
        width={size}
        height={size}
        priority
        className="shrink-0 rounded-lg"
        style={{ width: size, height: size }}
      />
      {withText ? (
        <span className={cn('text-base font-semibold tracking-tight text-foreground', textClassName)}>
          FixTrack
        </span>
      ) : null}
    </span>
  );
}

export function WordmarkLogo({ className }: { className?: string }) {
  return (
    <Image
      src="/fixtrack-wordmark.webp"
      alt="FixTrack"
      width={1344}
      height={756}
      priority
      className={cn('h-auto w-full max-w-[280px] rounded-lg', className)}
    />
  );
}
