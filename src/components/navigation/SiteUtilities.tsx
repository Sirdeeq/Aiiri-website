import { ArrowLeft, ArrowUp } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

export function SiteUtilities() {
  const navigate = useNavigate();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  function goBack() {
    if (window.history.length > 1) navigate(-1);
    else navigate('/');
  }

  function toTop() {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }

  return (
    <>
      <button
        type="button"
        onClick={goBack}
        className="fixed bottom-24 left-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-border bg-surface text-fg shadow-md transition hover:-translate-x-0.5 hover:border-primary hover:text-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:bottom-6 sm:left-6"
        aria-label="Previous page"
      >
        <ArrowLeft className="h-5 w-5" />
      </button>
      {showTop ? (
        <button
          type="button"
          onClick={toTop}
          className="fixed bottom-24 right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-primary-fg shadow-lg transition hover:-translate-y-0.5 hover:opacity-90 focus:outline-none focus-visible:ring-2 focus-visible:ring-primary sm:bottom-24 sm:right-6 motion-reduce:transition-none"
          aria-label="Scroll to top"
        >
          <ArrowUp className="h-5 w-5" />
        </button>
      ) : null}
    </>
  );
}
