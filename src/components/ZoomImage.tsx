"use client";

import Image from "next/image";
import { useLayoutEffect, useRef, useState, type SyntheticEvent } from "react";

type Props = { src: string; alt: string; width: number; height: number; sizes: string };

// Same feel as the chat button: the screenshot grows out of its place on the page into the full
// screen view, and shrinks back into it when closed. With reduced motion it simply appears.
const EASE_OUT = "cubic-bezier(0.22, 1, 0.36, 1)"; // same curve as the chat morph
const GROW_MS = 400;
const SHRINK_MS = 320;

const reducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** Transform that lays the big image exactly over the thumbnail (the big image's origin is its top left). */
const overThumb = (thumb: DOMRect, big: DOMRect): Keyframe => ({
  transform: `translate(${thumb.left - big.left}px, ${thumb.top - big.top}px) scale(${thumb.width / big.width}, ${thumb.height / big.height})`,
});

/** A screenshot that opens full screen when clicked (native <dialog>: Esc, the Close button or a click closes it). */
export default function ZoomImage({ src, alt, width, height, sizes }: Props) {
  const thumbRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const bigRef = useRef<HTMLImageElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const busy = useRef(false); // true while it grows or shrinks, so clicks can't stack
  const [open, setOpen] = useState(false);
  const [placeholder, setPlaceholder] = useState(""); // the small image, shown until the big one loads
  const [box, setBox] = useState({ w: 0, h: 0 }); // big image size, set up front so the morph knows where it ends

  function show() {
    if (busy.current || open) return;
    busy.current = true;
    setPlaceholder(thumbRef.current?.querySelector("img")?.currentSrc ?? "");
    // Fit in 96% of the width and 92% of the height of the window, never larger than the real image.
    const fit = Math.min((window.innerWidth * 0.96) / width, (window.innerHeight * 0.92) / height, 1);
    setBox({ w: Math.round(width * fit), h: Math.round(height * fit) });
    setOpen(true);
  }

  async function hide() {
    const dialog = dialogRef.current;
    const big = bigRef.current;
    const thumb = thumbRef.current;
    if (busy.current || !dialog?.open) return;
    busy.current = true;
    if (big && thumb && !reducedMotion()) {
      const from = big.getBoundingClientRect();
      const to = thumb.getBoundingClientRect();
      closeRef.current?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120, fill: "forwards" });
      dialog.animate([{ opacity: 1 }, { opacity: 0 }], {
        duration: SHRINK_MS,
        easing: "ease-in",
        pseudoElement: "::backdrop",
        fill: "forwards",
      });
      await big
        .animate([{ transform: "none" }, overThumb(to, from)], { duration: SHRINK_MS, easing: EASE_OUT, fill: "forwards" })
        .finished.catch(() => {});
    }
    dialog.close(); // onClosed finishes the job
  }

  function onClosed() {
    dialogRef.current?.getAnimations({ subtree: true }).forEach((a) => a.cancel());
    thumbRef.current?.classList.remove("invisible");
    setOpen(false);
    busy.current = false;
    thumbRef.current?.focus({ preventScroll: true });
  }

  // Esc: run the shrink instead of closing at once.
  function onCancel(e: SyntheticEvent) {
    e.preventDefault();
    hide();
  }

  // Runs after the big image is in the DOM but before it is painted, so nothing flashes.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const big = bigRef.current;
    const thumb = thumbRef.current;
    if (!open || !dialog || !big || !thumb) return;
    dialog.showModal();
    closeRef.current?.focus({ preventScroll: true });
    if (reducedMotion()) {
      busy.current = false;
      return;
    }
    const from = thumb.getBoundingClientRect();
    const to = big.getBoundingClientRect();
    thumb.classList.add("invisible"); // it has "lifted off" the page
    dialog.animate([{ opacity: 0 }, { opacity: 1 }], { duration: GROW_MS, easing: "ease-out", pseudoElement: "::backdrop" });
    closeRef.current?.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: GROW_MS - 100, fill: "backwards" });
    big
      .animate([overThumb(from, to), { transform: "none" }], { duration: GROW_MS, easing: EASE_OUT })
      .finished.catch(() => {})
      .then(() => {
        busy.current = false;
      });
  }, [open]);

  return (
    <>
      <button
        ref={thumbRef}
        type="button"
        onClick={show}
        className="group relative block w-full cursor-zoom-in overflow-hidden rounded-xl border border-foreground/15 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground"
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={sizes}
          className="h-auto w-full transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.02]"
        />
        <span className="absolute right-2 bottom-2 rounded-full bg-foreground px-3 py-1 text-xs font-medium text-background opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
          Click to zoom
        </span>
      </button>

      <dialog
        ref={dialogRef}
        aria-label={alt}
        onClose={onClosed}
        onCancel={onCancel}
        onClick={hide}
        className="zoom-dialog m-auto max-h-none max-w-none cursor-zoom-out overflow-visible bg-transparent p-0"
      >
        <button
          ref={closeRef}
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            hide();
          }}
          className="fixed top-4 right-4 rounded-full bg-white px-4 py-2 text-sm font-medium text-black hover:opacity-80"
        >
          Close<span className="sr-only"> enlarged image</span>
        </button>
        {open && (
          // The small image sits behind the big one, so the morph never shows an empty box while it loads.
          <Image
            ref={bigRef}
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="100vw"
            loading="eager"
            style={{ width: box.w, height: box.h, backgroundImage: placeholder ? `url(${placeholder})` : undefined }}
            className="origin-top-left rounded-lg bg-size-[100%_100%]"
          />
        )}
      </dialog>
    </>
  );
}
