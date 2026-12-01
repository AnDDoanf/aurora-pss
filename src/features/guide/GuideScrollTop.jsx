import React, { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';
import { useTranslation } from '../../i18n/useTranslation';
import { Button } from '../../components/ui/Button';

const minimumScroll = 480;
const revealDelay = 220;
const upwardDistance = 24;

export function scrollGuideToTop(heading) {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  heading?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: reducedMotion ? 'instant' : 'smooth' });
}

export function scrollGuideToElement(element) {
  if (!element) return;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  element.focus({ preventScroll: true });
  element.scrollIntoView({ block: 'start', behavior: reducedMotion ? 'instant' : 'smooth' });
}

export function GuideScrollTop({ topRef }) {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    let previousY = window.scrollY;
    let peakY = previousY;
    let revealed = false;
    let timer;

    function update() {
      const y = window.scrollY;
      window.clearTimeout(timer);

      if (y < minimumScroll) {
        revealed = false;
        peakY = y;
        setVisible(false);
      } else if (!revealed) {
        timer = window.setTimeout(() => {
          revealed = true;
          peakY = window.scrollY;
          setVisible(true);
        }, revealDelay);
      } else if (y > previousY) {
        peakY = y;
        setVisible(false);
      } else if (peakY - y >= upwardDistance) {
        setVisible(true);
      }

      previousY = y;
    }

    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => {
      window.removeEventListener('scroll', update);
      window.clearTimeout(timer);
    };
  }, []);

  const label = t('pages.guide.backToTop');
  return (
    <Button variant="unstyled"
      type="button"
      aria-label={label}
      title={label}
      aria-hidden={!visible}
      disabled={!visible}
      onClick={() => scrollGuideToTop(topRef.current)}
      className={`fixed bottom-[max(1rem,env(safe-area-inset-bottom))] right-4 z-30 grid h-11 w-11 place-items-center rounded-full border border-indigo-400/60 bg-indigo-700 text-white shadow-lg transition-opacity duration-200 hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300 motion-reduce:transition-none sm:right-6 ${visible ? 'opacity-100' : 'pointer-events-none opacity-0'}`}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </Button>
  );
}
