export interface CountryStates {
  name: string;
  states: string[];
}

const COUNTRIES_STATES_URL = 'https://countriesnow.space/api/v0.1/countries/states';

const FALLBACK: CountryStates[] = [
  {
    name: 'Nigeria',
    states: [
      'Abia',
      'Adamawa',
      'Akwa Ibom',
      'Anambra',
      'Bauchi',
      'Bayelsa',
      'Benue',
      'Borno',
      'Cross River',
      'Delta',
      'Ebonyi',
      'Edo',
      'Ekiti',
      'Enugu',
      'FCT',
      'Gombe',
      'Imo',
      'Jigawa',
      'Kaduna',
      'Kano',
      'Katsina',
      'Kebbi',
      'Kogi',
      'Kwara',
      'Lagos',
      'Nasarawa',
      'Niger',
      'Ogun',
      'Ondo',
      'Osun',
      'Oyo',
      'Plateau',
      'Rivers',
      'Sokoto',
      'Taraba',
      'Yobe',
      'Zamfara',
    ],
  },
  {
    name: 'Kenya',
    states: ['Nairobi', 'Mombasa', 'Kisumu', 'Nakuru', 'Kiambu', 'Uasin Gishu', 'Machakos', 'Kajiado'],
  },
  { name: 'Ghana', states: ['Greater Accra', 'Ashanti', 'Northern', 'Western', 'Eastern', 'Central', 'Volta'] },
  { name: 'South Africa', states: ['Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Free State', 'Limpopo'] },
  { name: 'Botswana', states: ['South-East', 'Central', 'Kgatleng', 'Kweneng', 'North-East', 'North-West', 'Southern'] },
];

let cache: CountryStates[] | null = null;
let pending: Promise<CountryStates[]> | null = null;

function preferAfricanFirst(list: CountryStates[]) {
  const preferred = ['Nigeria', 'Kenya', 'Ghana', 'South Africa', 'Botswana', 'Uganda', 'Tanzania', 'Rwanda'];
  return [...list].sort((a, b) => {
    const ai = preferred.indexOf(a.name);
    const bi = preferred.indexOf(b.name);
    if (ai !== -1 || bi !== -1) {
      if (ai === -1) return 1;
      if (bi === -1) return -1;
      return ai - bi;
    }
    return a.name.localeCompare(b.name);
  });
}

function countryDisplayName(record: { name?: string; iso2?: string; iso3?: string }) {
  const iso = String(record.iso3 || record.iso2 || '').toUpperCase();
  if (iso === 'COD' || iso === 'CD') return 'Democratic Republic of the Congo';
  if (iso === 'COG' || iso === 'CG') return 'Republic of the Congo';
  return String(record.name || '').trim();
}

function uniqueCountries(list: CountryStates[]) {
  const map = new Map<string, CountryStates>();
  for (const item of list) {
    const key = item.name.toLowerCase();
    const existing = map.get(key);
    if (!existing) {
      map.set(key, { name: item.name, states: [...new Set(item.states)] });
      continue;
    }
    existing.states = [...new Set([...existing.states, ...item.states])].sort((a, b) => a.localeCompare(b));
  }
  return [...map.values()];
}

function normalize(raw: unknown): CountryStates[] {
  const rows = Array.isArray(raw) ? raw : [];
  return preferAfricanFirst(
    uniqueCountries(
      rows
        .map((row) => {
          const record = row as { name?: string; iso2?: string; iso3?: string; states?: Array<string | { name?: string }> };
          const name = countryDisplayName(record);
          const states = [...new Set(
            (record.states || [])
              .map((state) => (typeof state === 'string' ? state : String(state?.name || '').trim()))
              .filter(Boolean),
          )].sort((a, b) => a.localeCompare(b));
          return { name, states };
        })
        .filter((item) => item.name),
    ),
  );
}

export async function listCountriesWithStates(): Promise<CountryStates[]> {
  if (cache) return cache;
  if (pending) return pending;
  pending = fetch(COUNTRIES_STATES_URL, { headers: { Accept: 'application/json' } })
    .then(async (response) => {
      if (!response.ok) throw new Error('Could not load countries');
      const payload = (await response.json()) as { data?: unknown };
      const list = normalize(payload.data);
      cache = list.length ? list : FALLBACK;
      return cache;
    })
    .catch(() => {
      cache = FALLBACK;
      return cache;
    })
    .finally(() => {
      pending = null;
    });
  return pending;
}
