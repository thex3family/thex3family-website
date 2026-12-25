import type { ImageLoaderProps } from "next/image"

// The site is hosted as plain files, so nothing resizes images on request.
// `src/scripts/buildStaticSite.mjs` writes every width ahead of time to the
// paths returned here.
const RESIZABLE = /^\/.+\.(png|jpe?g|webp|avif)$/i

const imageLoader = ({ src, width }: ImageLoaderProps): string =>
  RESIZABLE.test(src) ? `/_img/${width}${src}.webp` : src

export default imageLoader
