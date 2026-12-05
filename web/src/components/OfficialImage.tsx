import { useState, type ReactNode } from 'react'
import { IMAGE_CREDIT, type OfficialImage } from '../images'

interface Props {
  image: OfficialImage
  /** CSS aspect-ratio for the frame. Reserves space so a failed load does not jump. */
  frame?: string
  children?: ReactNode
}

// The same dark wash the rest of the site uses, so a dead hotlink
// looks like an empty panel instead of a broken-image icon.
const FALLBACK =
  'radial-gradient(ellipse at top, #243044 0%, #10141c 55%)'

export default function OfficialImage({ image, frame = '2.47 / 1', children }: Props) {
  const [failed, setFailed] = useState(false)

  return (
    <figure className="m-0">
      <div
        className="relative overflow-hidden rounded-lg border border-ink-800 bg-ink-950"
        style={{ aspectRatio: frame }}
      >
        {failed ? (
          <div
            data-testid="image-fallback"
            className="absolute inset-0"
            style={{ backgroundImage: FALLBACK }}
            role="img"
            aria-label={`${image.alt}. Image unavailable.`}
          />
        ) : (
          <img
            src={image.src}
            alt={`${image.alt}. ${IMAGE_CREDIT}`}
            width={image.width}
            height={image.height}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="absolute inset-0 h-full w-full object-cover"
            style={{ objectPosition: image.objectPosition }}
            onError={() => setFailed(true)}
          />
        )}
        {children ? (
          <div className="relative z-10 h-full">{children}</div>
        ) : null}
      </div>
      <figcaption className="mt-1 text-xs text-paper-300">
        {IMAGE_CREDIT}
        {' · '}
        <a
          href={image.sourcePage}
          target="_blank"
          rel="noreferrer"
          className="text-brass-300 underline underline-offset-2"
        >
          {image.sourceLabel}
        </a>
      </figcaption>
    </figure>
  )
}
