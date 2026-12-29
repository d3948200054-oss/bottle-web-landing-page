import { useState, type CSSProperties } from 'react';
import { BrandMark } from './Icons';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  id?: string;
  width?: number;
  height?: number;
  loading?: 'eager' | 'lazy';
  decoding?: 'async' | 'sync' | 'auto';
  fetchPriority?: 'high' | 'low' | 'auto';
  style?: CSSProperties;
  dataFinish?: string;
  fallbackLabel?: string;
}

export function SafeImage({
  src,
  alt,
  className,
  id,
  width,
  height,
  loading = 'lazy',
  decoding = 'async',
  fetchPriority,
  style,
  dataFinish,
  fallbackLabel,
}: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div
        className={`img-fallback${className ? ` ${className}` : ''}`}
        id={id}
        style={style}
        role="img"
        aria-label={alt}
        data-finish={dataFinish}
      >
        <BrandMark />
        {fallbackLabel && <span className="img-fallback-label">{fallbackLabel}</span>}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      id={id}
      width={width}
      height={height}
      loading={loading}
      decoding={decoding}
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      style={style}
      data-finish={dataFinish}
      onError={() => setFailed(true)}
    />
  );
}
