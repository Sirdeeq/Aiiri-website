import { useEffect, useState } from 'react';
import type { PartnerItem } from '@/types/partner';
import { fetchPartnerCatalog, type PartnerCatalog } from '@/services/partners/partnerService';

const emptyCatalog: PartnerCatalog = { directory: [], about: [], categoryCounts: {} };

export function usePartnerCatalog() {
  const [catalog, setCatalog] = useState<PartnerCatalog>(emptyCatalog);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchPartnerCatalog().then((data) => {
      if (active) {
        setCatalog(data);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { ...catalog, loading };
}

export function useDirectoryPartners() {
  const { directory, loading } = usePartnerCatalog();
  return { partners: directory as PartnerItem[], loading };
}

export function useAboutPartners() {
  const { about, loading } = usePartnerCatalog();
  return { partners: about as PartnerItem[], loading };
}
