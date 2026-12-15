import { Heart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { canTrackAnalytics, fetchEngagement, toggleLike } from '@/services/analytics/tracker';
import { openCookieSettings } from '@/components/privacy/CookieConsent';

export function LikeButton({ contentId }: { contentId: number }) {
  const [likes, setLikes] = useState(0);
  const [liked, setLiked] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    void fetchEngagement(contentId).then((data) => {
      setLikes(data.likes);
      setLiked(data.liked);
    });
  }, [contentId]);

  async function onClick() {
    if (!canTrackAnalytics()) {
      openCookieSettings();
      return;
    }
    if (busy) return;
    setBusy(true);
    const next = !liked;
    setLiked(next);
    setLikes((value) => Math.max(0, value + (next ? 1 : -1)));
    const result = await toggleLike(contentId, next);
    if (result) {
      setLikes(result.likes);
      setLiked(result.liked);
    }
    setBusy(false);
  }

  return (
    <button
      type="button"
      onClick={() => void onClick()}
      className="mt-6 inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-fg hover:border-primary hover:text-primary"
      aria-pressed={liked}
    >
      <Heart className={`h-4 w-4 ${liked ? 'fill-primary text-primary' : ''}`} />
      {liked ? 'Liked' : 'Like'} · {likes}
    </button>
  );
}
