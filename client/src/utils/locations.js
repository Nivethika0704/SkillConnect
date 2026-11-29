export const CHENNAI_AREAS = [
  { area: 'T. Nagar', city: 'Chennai', lat: 13.0418, lng: 80.2341, isSampleLocation: true },
  { area: 'Adyar', city: 'Chennai', lat: 13.0012, lng: 80.2565, isSampleLocation: true },
  { area: 'Anna Nagar', city: 'Chennai', lat: 13.085, lng: 80.2101, isSampleLocation: true },
  { area: 'Mylapore', city: 'Chennai', lat: 13.0339, lng: 80.2676, isSampleLocation: true },
  { area: 'Velachery', city: 'Chennai', lat: 12.9756, lng: 80.2207, isSampleLocation: true },
  { area: 'Guindy', city: 'Chennai', lat: 13.0067, lng: 80.2206, isSampleLocation: true },
  { area: 'Nungambakkam', city: 'Chennai', lat: 13.0569, lng: 80.2425, isSampleLocation: true },
  { area: 'Kodambakkam', city: 'Chennai', lat: 13.0524, lng: 80.2248, isSampleLocation: true },
  { area: 'Besant Nagar', city: 'Chennai', lat: 13.0002, lng: 80.2668, isSampleLocation: true },
];

export const ALL_SKILLS = [
  'Plumbing',
  'Pipe Repair',
  'Leak Fix',
  'Water Tank Cleaning',
  'Wiring',
  'MCB & Fuse Repair',
  'Inverter Setup',
  'Ceiling Fan & Lighting',
  'Door & Lock Repair',
  'Modular Wardrobe',
  'Furniture Assembly',
  'Split AC Service',
  'Gas Refill',
  'Interior Painting',
  'Waterproofing',
  'Deep Kitchen Cleaning',
  'Bathroom Sanitization',
  'Blouse Stitching',
  'Alterations',
  'Laptop Repair',
  'SSD & RAM Upgrade',
  'Terrace Garden Care',
  'Washing Machine Repair',
  'Refrigerator Cooling',
];

export function addRecentlyViewedWorker(worker) {
  if (!worker?._id) return;
  try {
    const existing = JSON.parse(localStorage.getItem('skillconnect_recent_workers') || '[]');
    const filtered = existing.filter((w) => w._id !== worker._id);
    const updated = [worker, ...filtered].slice(0, 6);
    localStorage.setItem('skillconnect_recent_workers', JSON.stringify(updated));
  } catch {
    // ignore storage errors
  }
}

export function getRecentlyViewedWorkers() {
  try {
    return JSON.parse(localStorage.getItem('skillconnect_recent_workers') || '[]');
  } catch {
    return [];
  }
}
