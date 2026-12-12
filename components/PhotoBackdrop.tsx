import cloudinaryLoader from "@/lib/cloudinaryLoader";

/**
 * A soft, blurred copy of a photo that fills the frame behind it.
 * Used wherever a photo is shown whole (object-contain) in a fixed frame, so a tall
 * or wide photo is never cropped and never leaves plain bars at its sides.
 * The parent must be `relative` and `overflow-hidden`. For Cloudinary photos a tiny
 * version is requested, so this adds almost nothing to the download.
 */
export default function PhotoBackdrop({ src }: { src: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={cloudinaryLoader({ src, width: 64 })}
      alt=""
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full scale-125 select-none object-cover opacity-70 blur-2xl"
    />
  );
}
