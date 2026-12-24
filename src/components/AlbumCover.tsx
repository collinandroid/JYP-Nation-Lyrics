import { memo, useEffect, useState } from 'react';
import { getAlbumById } from '../data/discography';

interface AlbumCoverProps {
  albumId: string;
  albumTitle: string;
  coverImage?: string;
  year?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_CLASSES: Record<NonNullable<AlbumCoverProps['size']>, string> = {
  xs: 'w-10 h-10 rounded',
  sm: 'w-14 h-14 rounded-md',
  md: 'w-full aspect-square rounded-lg',
  lg: 'w-44 h-44 sm:w-52 sm:h-52 rounded-xl',
  xl: 'w-56 h-56 sm:w-64 sm:h-64 rounded-xl',
};

export const AlbumCover = memo(function AlbumCover({
  albumId,
  albumTitle,
  coverImage,
  year,
  size = 'md',
  className = '',
}: AlbumCoverProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const album = getAlbumById(albumId);
  const src = coverImage || album?.coverImage;

  useEffect(() => {
    setImgFailed(false);
  }, [src]);
  const accent = album?.accentColor || '#FF7A00';
  const secondary = album?.accentSecondary || '#18181B';
  const displayYear = year || album?.year || 2024;
  const shortTitle = albumTitle.replace(/\(.*?\)/g, '').trim();
  const isCompact = size === 'xs' || size === 'sm';

  if (src && !imgFailed) {
    return (
      <div
        className={`relative overflow-hidden shrink-0 bg-[#141418] border border-white/10 ${SIZE_CLASSES[size]} ${className}`}
      >
        <img
          src={src}
          alt={`${albumTitle} album cover`}
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="w-full h-full object-cover"
        />
        {!isCompact && (
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/15" />
        )}
        {!isCompact && (
          <div className="pointer-events-none absolute bottom-2.5 left-3 right-3 flex items-end justify-between gap-2">
            <span className="font-display text-sm font-bold tracking-wide text-white/95 truncate uppercase">
              {album?.titleKr || shortTitle}
            </span>
            <span className="font-mono-tabular text-[10px] text-white/70 shrink-0">
              {displayYear}
            </span>
          </div>
        )}
      </div>
    );
  }

  // Bespoke museum-grade typographic album sleeve for non-photographic eras (zero broken images)
  return (
    <div
      className={`relative overflow-hidden shrink-0 border border-white/10 flex flex-col justify-between select-none ${SIZE_CLASSES[size]} ${className}`}
      style={{
        background: `radial-gradient(120% 110% at 85% 15%, ${accent}55 0%, ${secondary} 58%, #09090B 100%)`,
      }}
    >
      {/* Subtle diagonal graphic accent */}
      <div
        className="pointer-events-none absolute inset-0 opacity-20"
        style={{
          backgroundImage: `repeating-linear-gradient(-45deg, transparent, transparent 10px, ${accent}44 10px, ${accent}44 11px)`,
        }}
      />
      <div className="relative z-10 flex items-start justify-between p-2.5">
        {!isCompact ? (
          <span className="font-mono-tabular text-[10px] tracking-widest uppercase text-white/65">
            {album?.subunit === 'MISAMO'
              ? 'MISAMO'
              : album?.artistId === 'twice'
              ? 'TWICE'
              : album?.artistId === 'itzy'
              ? 'ITZY'
              : album?.artistId === 'nmixx'
              ? 'NMIXX'
              : album?.artistId === '3racha'
              ? '3RACHA'
              : 'SKZ'}{' '}
            · {displayYear}
          </span>
        ) : (
          <span
            className="w-1.5 h-1.5 rounded-full"
            style={{ backgroundColor: accent }}
          />
        )}
        {!isCompact && album?.japanese && (
          <span className="font-mono-tabular text-[9px] tracking-wider uppercase text-white/60">
            JP
          </span>
        )}
      </div>

      <div className={`relative z-10 ${isCompact ? 'p-1.5' : 'p-3 pt-0'}`}>
        <div
          className={`font-display font-bold leading-[0.95] text-white uppercase tracking-tight ${
            isCompact
              ? 'text-[10px] line-clamp-2'
              : size === 'lg' || size === 'xl'
              ? 'text-2xl sm:text-3xl line-clamp-3'
              : 'text-lg sm:text-xl line-clamp-2'
          }`}
        >
          {shortTitle}
        </div>
        {!isCompact && (
          <div className="mt-1.5 h-[2px] w-8 rounded-full" style={{ backgroundColor: accent }} />
        )}
      </div>
    </div>
  );
});
