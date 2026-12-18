import React from 'react';

interface BotanicalPictureProps {
  basePath: string;
  alt: string;
  width: number;
  height: number;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

export const BotanicalPicture: React.FC<BotanicalPictureProps> = ({
  basePath,
  alt,
  width,
  height,
  className = '',
  priority = false,
}) => {
  return (
    <picture className="block h-full w-full">
      <source srcSet={`${basePath}.avif`} type="image/avif" />
      <source srcSet={`${basePath}.webp`} type="image/webp" />
      <img
        src={`${basePath}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? 'eager' : 'lazy'}
        decoding={priority ? 'sync' : 'async'}
        fetchPriority={priority ? 'high' : 'auto'}
        className={className}
      />
    </picture>
  );
};
