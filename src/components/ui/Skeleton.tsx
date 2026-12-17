import type { CSSProperties } from 'react';

type SkeletonRounded = 'sm' | 'md' | 'lg' | 'full';

const ROUNDED_CLASS: Record<SkeletonRounded, string> = {
  sm: 'skeleton--rounded-sm',
  md: 'skeleton--rounded-md',
  lg: 'skeleton--rounded-lg',
  full: 'skeleton--rounded-full',
};

export interface SkeletonProps {
  className?: string;
  width?: CSSProperties['width'];
  height?: CSSProperties['height'];
  rounded?: SkeletonRounded;
}

export function Skeleton({
  className = '',
  width,
  height,
  rounded = 'sm',
}: SkeletonProps) {
  const style: CSSProperties = {};
  if (width !== undefined) style.width = width;
  if (height !== undefined) style.height = height;

  return (
    <span
      className={`skeleton ${ROUNDED_CLASS[rounded]} ${className}`.trim()}
      style={style}
      aria-hidden
    />
  );
}