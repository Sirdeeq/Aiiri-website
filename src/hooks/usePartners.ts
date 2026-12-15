import { useEffect, useState } from 'react';
import type { PartnerItem } from '@/types/partner';
import { fetchAboutPartners, fetchDirectoryPartners } from '@/services/partners/partnerService';

export function useDirectoryPartners() {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchDirectoryPartners().then((items) => {
      if (active) {
        setPartners(items);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { partners, loading };
}

export function useAboutPartners() {
  const [partners, setPartners] = useState<PartnerItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    void fetchAboutPartners().then((items) => {
      if (active) {
        setPartners(items);
        setLoading(false);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  return { partners, loading };
}
