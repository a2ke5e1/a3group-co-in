"use client";

import ChevronLeftIcon from "@material-symbols/svg-400/rounded/chevron_left.svg?react";
import ChevronRightIcon from "@material-symbols/svg-400/rounded/chevron_right.svg?react";
import CloseIcon from "@material-symbols/svg-400/rounded/close.svg?react";
import { cva, VariantProps } from "class-variance-authority";
import { IconButton } from "m3-expressive-react";
import Image from "next/image";
import React, {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import styles from "./screenshots-holder.module.css";

const screenshotsVariants = cva(
  "flex flex-row overflow-x-auto gap-4 mt-4 pb-2 overscroll-x-contain",
  {
    variants: {},
    defaultVariants: {},
  },
);

interface ScreenshotItem {
  src: string;
  alt: string;
}

interface ScreenshotGalleryProps
  extends React.HtmlHTMLAttributes<HTMLDivElement>,
    VariantProps<typeof screenshotsVariants> {
  screenshots: ScreenshotItem[];
}

const Screenshots = React.forwardRef<HTMLDivElement, ScreenshotGalleryProps>(
  ({ screenshots, className, ...props }, ref) => {
    const dialogRef = useRef<HTMLDialogElement>(null);
    const trackRef = useRef<HTMLDivElement>(null);
    const miniStripRef = useRef<HTMLDivElement>(null);
    const titleId = useId();

    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    const [announcement, setAnnouncement] = useState("");

    const activeIndexRef = useRef(0);
    const settledIndexRef = useRef(0);
    const pendingTargetRef = useRef<number | null>(null);
    const rafIdRef = useRef<number | null>(null);
    const debounceTimerRef = useRef<number | null>(null);
    const backdropPressSlideRef = useRef<EventTarget | null>(null);

    const total = screenshots.length;

    const scrollToIndex = useCallback(
      (index: number, behavior: ScrollBehavior = "smooth") => {
        const track = trackRef.current;
        if (!track || total === 0) return;

        const clamped = ((index % total) + total) % total;
        const slide = track.children[clamped] as HTMLElement | undefined;
        if (!slide) return;

        activeIndexRef.current = clamped;
        setActiveIndex(clamped);

        const prefersReduced =
          typeof window !== "undefined" &&
          window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        const effectiveBehavior: ScrollBehavior =
          prefersReduced || behavior === "instant" ? "instant" : "smooth";

        if (effectiveBehavior === "smooth") {
          pendingTargetRef.current = clamped;
        } else {
          pendingTargetRef.current = null;
          settledIndexRef.current = clamped;
        }

        track.scrollTo({
          left: slide.offsetLeft,
          behavior: effectiveBehavior,
        });
      },
      [total],
    );

    const openPreview = useCallback(
      (index: number) => {
        const dialog = dialogRef.current;
        if (!dialog || total === 0) return;

        setAnnouncement("");
        setIsOpen(true);
        if (!dialog.open) {
          dialog.showModal();
        }
        requestAnimationFrame(() => {
          scrollToIndex(index, "instant");
        });
      },
      [scrollToIndex, total],
    );

    const closePreview = useCallback(() => {
      const dialog = dialogRef.current;
      if (dialog?.open) {
        dialog.close();
      }
    }, []);

    const handleDialogClose = useCallback(() => {
      pendingTargetRef.current = null;
      setIsOpen(false);
      setAnnouncement("");
    }, []);

    const goPrev = useCallback(() => {
      if (total <= 1) return;
      const base = pendingTargetRef.current ?? activeIndexRef.current;
      scrollToIndex(base - 1, "smooth");
    }, [scrollToIndex, total]);

    const goNext = useCallback(() => {
      if (total <= 1) return;
      const base = pendingTargetRef.current ?? activeIndexRef.current;
      scrollToIndex(base + 1, "smooth");
    }, [scrollToIndex, total]);

    const getNearestIndex = useCallback(() => {
      const track = trackRef.current;
      if (!track || track.clientWidth === 0) return activeIndexRef.current;
      const raw = Math.round(track.scrollLeft / track.clientWidth);
      return Math.max(0, Math.min(total - 1, raw));
    }, [total]);

    const handleSettle = useCallback(() => {
      const nearest = getNearestIndex();
      if (
        pendingTargetRef.current !== null &&
        nearest !== pendingTargetRef.current
      ) {
        return;
      }
      pendingTargetRef.current = null;
      if (nearest !== activeIndexRef.current) {
        activeIndexRef.current = nearest;
        setActiveIndex(nearest);
      }
      if (nearest !== settledIndexRef.current && screenshots[nearest]) {
        settledIndexRef.current = nearest;
        setAnnouncement(
          `Slide ${nearest + 1} of ${total}: ${screenshots[nearest].alt}`,
        );
      }
    }, [getNearestIndex, screenshots, total]);

    // Keep the active mini preview centered inside the bottom strip
    useEffect(() => {
      const strip = miniStripRef.current;
      if (!strip || !isOpen) return;
      const item = strip.children[activeIndex] as HTMLElement | undefined;
      if (!item) return;

      const targetLeft =
        item.offsetLeft - strip.clientWidth / 2 + item.offsetWidth / 2;
      strip.scrollTo({ left: Math.max(0, targetLeft) });
    }, [activeIndex, isOpen]);

    useEffect(() => {
      const track = trackRef.current;
      if (!track || !isOpen) return;

      const supportsScrollEnd = "onscrollend" in window;

      const onScroll = () => {
        if (pendingTargetRef.current === null) {
          if (rafIdRef.current === null) {
            rafIdRef.current = requestAnimationFrame(() => {
              rafIdRef.current = null;
              const nearest = getNearestIndex();
              if (nearest !== activeIndexRef.current) {
                activeIndexRef.current = nearest;
                setActiveIndex(nearest);
              }
            });
          }
        }

        if (!supportsScrollEnd) {
          if (debounceTimerRef.current !== null) {
            window.clearTimeout(debounceTimerRef.current);
          }
          debounceTimerRef.current = window.setTimeout(handleSettle, 120);
        }
      };

      track.addEventListener("scroll", onScroll, { passive: true });
      if (supportsScrollEnd) {
        track.addEventListener("scrollend", handleSettle);
      }

      return () => {
        track.removeEventListener("scroll", onScroll);
        if (supportsScrollEnd) {
          track.removeEventListener("scrollend", handleSettle);
        }
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
        if (debounceTimerRef.current !== null) {
          window.clearTimeout(debounceTimerRef.current);
          debounceTimerRef.current = null;
        }
      };
    }, [getNearestIndex, handleSettle, isOpen]);

    const handleKeyDown = useCallback(
      (event: React.KeyboardEvent<HTMLDialogElement>) => {
        if (event.key === "ArrowLeft") {
          event.preventDefault();
          goPrev();
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          goNext();
        } else if (event.key === "Home") {
          event.preventDefault();
          scrollToIndex(0, "smooth");
        } else if (event.key === "End") {
          event.preventDefault();
          scrollToIndex(total - 1, "smooth");
        }
      },
      [goNext, goPrev, scrollToIndex, total],
    );

    const activeScreenshot = screenshots[activeIndex];

    return (
      <div className={className} {...props} ref={ref}>
        <h1 className="text-title-large text-on-surface">Screenshots</h1>

        <div className={cn(screenshotsVariants())}>
          {screenshots.map((screenshot, index) => (
            <button
              key={screenshot.src + index}
              type="button"
              className={styles.thumbButton}
              aria-label={`View ${screenshot.alt} (${index + 1} of ${total})`}
              onClick={() => openPreview(index)}
            >
              <Image
                src={screenshot.src}
                width={120}
                quality={100}
                height={260}
                alt={screenshot.alt}
                className="pointer-events-none h-auto w-[120px] select-none rounded-xl"
              />
            </button>
          ))}
        </div>

        <dialog
          ref={dialogRef}
          aria-labelledby={titleId}
          onClose={handleDialogClose}
          onKeyDown={handleKeyDown}
          className={styles.previewDialog}
          {...({ closedby: "any" } as Record<string, string>)}
        >
          {/* Minimal translucent top bar */}
          <header className="flex shrink-0 items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex min-w-0 items-center gap-3">
              {total > 0 && (
                <span className="text-label-large shrink-0 rounded-full bg-white/15 px-3 py-1 font-medium text-white tabular-nums backdrop-blur-md">
                  {activeIndex + 1} / {total}
                </span>
              )}
              <h1
                id={titleId}
                className="text-body-medium truncate text-white/80"
              >
                {activeScreenshot?.alt ?? "Screenshot preview"}
              </h1>
            </div>

            <IconButton
              variant="standard"
              size="sm"
              shape="round"
              aria-label="Close screenshot preview"
              className={styles.overlayControl}
              onClick={closePreview}
              icon={<CloseIcon />}
            />
          </header>

          {/* Main swipeable & keyboard-accessible stage */}
          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            {total > 1 && (
              <div className="pointer-events-none absolute inset-y-0 left-4 z-10 hidden items-center sm:flex">
                <IconButton
                  variant="standard"
                  size="md"
                  shape="round"
                  aria-label="Previous screenshot"
                  className={cn(styles.overlayControl, "pointer-events-auto")}
                  onClick={goPrev}
                  icon={<ChevronLeftIcon />}
                />
              </div>
            )}

            <div
              ref={trackRef}
              className={styles.track}
              role="region"
              aria-roledescription="carousel"
              aria-label="Screenshot gallery"
            >
              {screenshots.map((screenshot, index) => (
                <div
                  key={screenshot.src + index}
                  role="group"
                  aria-roledescription="slide"
                  aria-label={`${index + 1} of ${total}`}
                  className={styles.slide}
                  onPointerDown={(e) => {
                    backdropPressSlideRef.current =
                      e.target === e.currentTarget ? e.currentTarget : null;
                  }}
                  onPointerUp={(e) => {
                    if (
                      backdropPressSlideRef.current === e.currentTarget &&
                      e.target === e.currentTarget
                    ) {
                      closePreview();
                    }
                    backdropPressSlideRef.current = null;
                  }}
                >
                  <Image
                    src={screenshot.src}
                    alt={screenshot.alt}
                    width={1224}
                    height={2570}
                    sizes="(max-width: 640px) 92vw, 75vw"
                    quality={100}
                    priority={isOpen && index === activeIndex}
                    draggable={false}
                    className="h-auto max-h-full w-auto max-w-full select-none rounded-2xl object-contain"
                  />
                </div>
              ))}
            </div>

            {total > 1 && (
              <div className="pointer-events-none absolute inset-y-0 right-4 z-10 hidden items-center sm:flex">
                <IconButton
                  variant="standard"
                  size="md"
                  shape="round"
                  aria-label="Next screenshot"
                  className={cn(styles.overlayControl, "pointer-events-auto")}
                  onClick={goNext}
                  icon={<ChevronRightIcon />}
                />
              </div>
            )}
          </div>

          {/* Bottom mini previews strip */}
          {total > 1 && (
            <footer className="flex shrink-0 justify-center px-4 pt-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <nav
                ref={miniStripRef}
                aria-label="Choose a screenshot"
                className={styles.miniStrip}
              >
                {screenshots.map((screenshot, index) => (
                  <button
                    key={screenshot.src + index}
                    type="button"
                    aria-label={`Go to screenshot ${index + 1} of ${total}: ${screenshot.alt}`}
                    aria-current={index === activeIndex ? "true" : undefined}
                    className={styles.miniThumb}
                    onClick={() => scrollToIndex(index, "smooth")}
                  >
                    <Image
                      src={screenshot.src}
                      alt=""
                      width={40}
                      height={84}
                      quality={80}
                      draggable={false}
                      className="pointer-events-none h-full w-full rounded-[6px] object-contain select-none"
                    />
                  </button>
                ))}
              </nav>
            </footer>
          )}

          <p className="sr-only" role="status" aria-live="polite">
            {announcement}
          </p>
        </dialog>
      </div>
    );
  },
);

Screenshots.displayName = "Screenshots";

export { Screenshots };
