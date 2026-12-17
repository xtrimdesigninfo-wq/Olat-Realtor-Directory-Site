import type { Property } from '../types/database';

export interface TourViewpoint {
  id: string;
  label: string;
  angleLabel: string;
  description: string;
}

export function parseSafeEmbedUrl(rawInput: string): string | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return null;

    // Normalize YouTube links to embeddable URL
    if (
      parsed.hostname === 'www.youtube.com' ||
      parsed.hostname === 'youtube.com' ||
      parsed.hostname === 'm.youtube.com'
    ) {
      const videoId = parsed.searchParams.get('v');
      if (videoId) {
        return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
      }
      if (parsed.pathname.startsWith('/embed/')) {
        return parsed.toString();
      }
    }

    if (parsed.hostname === 'youtu.be') {
      const videoId = parsed.pathname.replace(/^\/+/, '');
      if (videoId) {
        return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
      }
    }

    return parsed.toString();
  } catch {
    return null;
  }
}

export function getTourViewpoints(property: Pick<Property, 'category' | 'title'>): TourViewpoint[] {
  const slug = (property.category?.slug || '').toLowerCase();
  const titleLower = property.title.toLowerCase();

  if (
    slug === 'land' ||
    (!slug && (/\b(plot|plots|land|acre|hectare)\b/.test(titleLower)))
  ) {
    return [
      {
        id: 'aerial',
        label: 'Aerial Parcel View',
        angleLabel: '360° Drone Panorama',
        description: 'Full perimeter orientation showing road setbacks, drainage, and access gate.',
      },
      {
        id: 'frontage',
        label: 'Road Frontage',
        angleLabel: '180° Street Level',
        description: 'Paved estate road approach and neighboring plot development context.',
      },
      {
        id: 'beacons',
        label: 'Boundary Beacons',
        angleLabel: 'Survey Alignment',
        description: 'Corner beacon markers ready for independent surveyor charting.',
      },
    ];
  }

  if (
    slug === 'commercial' ||
    slug === 'industrial' ||
    (!slug && /\b(office|warehouse|retail|plaza|mall|factory)\b/.test(titleLower))
  ) {
    return [
      {
        id: 'lobby',
        label: 'Building Reception',
        angleLabel: '360° Atrium View',
        description: 'Turnstile access lobby, concierge desk, and dual high-speed elevator bank.',
      },
      {
        id: 'floorplate',
        label: 'Open Floorplate',
        angleLabel: '360° Interior Panorama',
        description: 'Column-free workspace layout, natural glazing, and raised floor ducting.',
      },
      {
        id: 'parking',
        label: 'Parking & Arrival',
        angleLabel: '360° Exterior View',
        description: 'Allocated basement & podium bays with secure entry checkpoint.',
      },
    ];
  }

  return [
    {
      id: 'exterior',
      label: 'Exterior Facade',
      angleLabel: '360° Compound View',
      description: 'Architectural elevation, driveway clearance, and perimeter gatehouse.',
    },
    {
      id: 'living',
      label: 'Living Lounge',
      angleLabel: '360° Interior Panorama',
      description: 'Double-aspect living room proportions, ceiling height, and natural daylight.',
    },
    {
      id: 'kitchen',
      label: 'Kitchen & Dining',
      angleLabel: '360° Interior Panorama',
      description: 'Fitted cabinetry, island circulation, and service corridor access.',
    },
    {
      id: 'suite',
      label: 'Primary Suite',
      angleLabel: '360° Bedroom View',
      description: 'Master suite layout, walk-in wardrobe, and en-suite bathroom finishes.',
    },
  ];
}
