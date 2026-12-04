import { ArrowRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { listMedia, mediaAssetUrl, type PublicMediaItem } from '@/services/media/mediaService';

function formatDate(value: string | null) {
  if (!value) return '';
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value));
}

export function LatestNewsSection() {
  const [items, setItems] = useState<PublicMediaItem[]>([]);

  useEffect(() => {
    let cancelled = false;
    listMedia({ homepage: true, pageSize: 3 })
      .then((result) => {
        if (!cancelled) setItems(result.data.items);
      })
      .catch(() => {
        if (!cancelled) setItems([]);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (items.length === 0) return null;

  return (
    <section className="border-y border-border bg-surface py-16 sm:py-20">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-display text-xs font-bold uppercase tracking-[0.2em] text-primary">Newsroom</p>
            <h2 className="mt-3 text-3xl font-extrabold tracking-tight">Latest published updates</h2>
          </div>
          <Button to="/media" variant="outline">
            All media
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </div>
        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {items.map((item) => {
            const cover = mediaAssetUrl(item.coverUrl);
            return (
              <li key={item.id}>
                <Link to={`/media/${item.slug}`} className="block rounded-lg border border-border bg-bg p-0 hover:border-primary">
                  {cover ? <img src={cover} alt="" className="aspect-video w-full rounded-t-lg object-cover" /> : null}
                  <div className="p-4">
                    <p className="text-xs text-muted">{formatDate(item.publishedAt)}</p>
                    <h3 className="mt-2 font-display text-lg font-bold">{item.title}</h3>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
