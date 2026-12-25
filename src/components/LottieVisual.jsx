import { useEffect, useRef } from 'react';

/**
 * Lightweight Lottie SVG renderer that plays once and holds the final open frame.
 */
export default function LottieVisual({
  animationData,
  label = 'Animated developer illustration',
  className = '',
  loop = false,
  speed = 0.7,
  staticFrame = 71,
  decorative = false,
}) {
  const containerRef = useRef(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || !animationData) return undefined;

    let isCancelled = false;
    let instance = null;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    import('lottie-web/build/player/lottie_light').then(({ default: lottie }) => {
      if (isCancelled || !containerRef.current) return;

      instance = lottie.loadAnimation({
        container: containerRef.current,
        renderer: 'svg',
        loop: prefersReducedMotion ? false : loop,
        autoplay: !prefersReducedMotion,
        animationData,
        rendererSettings: {
          preserveAspectRatio: 'xMidYMid meet',
        },
      });

      instance.setSpeed(speed);

      const holdFrame = Math.max(
        0,
        Math.min(staticFrame, (animationData.op || 72) - 1)
      );

      if (prefersReducedMotion) {
        instance.goToAndStop(holdFrame, true);
      } else if (!loop) {
        instance.addEventListener('complete', () => {
          if (!isCancelled && instance) {
            instance.goToAndStop(holdFrame, true);
          }
        });
      }
    });

    return () => {
      isCancelled = true;
      if (instance) {
        instance.destroy();
      }
    };
  }, [animationData, loop, speed, staticFrame]);

  return (
    <div
      ref={containerRef}
      className={className}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? 'true' : undefined}
    />
  );
}
