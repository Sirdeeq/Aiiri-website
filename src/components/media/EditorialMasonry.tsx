import { GalleryImage } from './GalleryImage';
import type { GalleryPhoto } from './galleryTypes';

export function EditorialMasonry({
  photos,
  onSelect,
}: {
  photos: GalleryPhoto[];
  onSelect?: (index: number) => void;
}) {
  if (!photos.length) return null;

  return (
    <div className="columns-1 gap-1 sm:columns-2 min-[1100px]:columns-3">
      {photos.map((photo, index) => (
        <GalleryImage
          key={photo.id}
          src={photo.src}
          alt={photo.alt}
          caption={photo.caption}
          category={photo.category}
          year={photo.year}
          index={index}
          onSelect={onSelect ? () => onSelect(index) : undefined}
        />
      ))}
    </div>
  );
}
