import type { Station } from '@/contracts';
import { stations as allStations } from '@/scenes/stationPicker/stationData';

/**
 * Builds the list of stops a visitor rides through, from their home station to Goregaon (B-08).
 * Pure. Data caveat: stations.json is unverified (H-01), so the route is "close enough for a joke
 * ride", not a timetable.
 */
export interface Route {
  /** Display names, first = where you board, last = Goregaon. Never empty. */
  stops: string[];
  /** Set when the ride needs a line change. `afterIndex` is the stop where the change happens. */
  change?: { afterIndex: number; at: string };
  /** True for cab/bus/walk entries: the on-screen ride is a road trip, not a train. */
  road: boolean;
}

/** "Versova (Line 1)" -> "Versova". */
export const displayName = (name: string): string => name.replace(/\s*\(Line [^)]*\)\s*$/, '');

const lineTag = (name: string): string => /\(Line ([^)]*)\)/.exec(name)?.[1] ?? '';

function segmentOf(s: Station, list: readonly Station[]): Station[] {
  const tag = lineTag(s.name);
  return list
    .filter((x) => x.line === s.line && lineTag(x.name) === tag)
    .sort((a, b) => a.order - b.order);
}

/** Stations from index of `from` to index of `to` inclusive, in travel order. */
function leg(seg: readonly Station[], fromId: string, toIndex: number): Station[] {
  const i = seg.findIndex((x) => x.id === fromId);
  if (i < 0 || toIndex < 0) return [];
  return i <= toIndex ? seg.slice(i, toIndex + 1) : seg.slice(toIndex, i + 1).reverse();
}

const goregaonIndex = (seg: readonly Station[]) =>
  seg.findIndex((x) => x.name.startsWith('Goregaon'));

const HARBOUR_BRANCH_START = 18; // orders above Goregaon on the harbour list are the Panvel side

export function buildRoute(station: Station, list: readonly Station[] = allStations): Route {
  if (station.line === 'other') {
    return {
      stops: [
        displayName(station.name).split(' (')[0]!,
        'Link Road',
        'Signal pe phase 2',
        'Goregaon',
      ],
      road: true,
    };
  }

  const seg = segmentOf(station, list);
  const names = (stops: readonly Station[]) => stops.map((x) => displayName(x.name));

  // Direct: same line reaches Goregaon.
  const direct = goregaonIndex(seg);
  const isHarbourBranch = station.line === 'harbour' && station.order >= HARBOUR_BRANCH_START;
  if (direct >= 0 && !isHarbourBranch) {
    return { stops: names(leg(seg, station.id, direct)), road: false };
  }

  // Needs a change.
  if (station.line === 'central' && station.interchange) {
    const toChange = leg(
      seg,
      station.id,
      seg.findIndex((x) => x.name === station.interchange),
    );
    const western = list.filter((x) => x.line === 'western').sort((a, b) => a.order - b.order);
    const second = leg(
      western,
      western.find((x) => x.name === station.interchange)?.id ?? '',
      goregaonIndex(western),
    );
    return joinLegs(names(toChange), names(second), station.interchange);
  }

  if (station.line === 'harbour') {
    const branch = seg.filter((x) => x.order >= HARBOUR_BRANCH_START);
    const first = leg(branch, station.id, 0); // down to the branch start
    const main = seg.filter((x) => x.order < HARBOUR_BRANCH_START);
    const wadala = main.find((x) => x.name === 'Wadala Road');
    const second = leg(main, wadala?.id ?? '', goregaonIndex(main));
    return joinLegs([...names(first), 'Wadala Road'], names(second), 'Wadala Road');
  }

  if (station.line === 'metro' && station.interchange) {
    const toChange = leg(
      seg,
      station.id,
      seg.findIndex((x) => x.name.startsWith(station.interchange!)),
    );
    const line2a = list
      .filter((x) => x.line === 'metro' && lineTag(x.name) === '2A')
      .sort((a, b) => a.order - b.order);
    const start = line2a.find((x) => x.name.startsWith('Andheri'));
    const second = leg(line2a, start?.id ?? '', goregaonIndex(line2a));
    return joinLegs(names(toChange), names(second), station.interchange);
  }

  return { stops: [displayName(station.name), 'Goregaon'], road: false };
}

function joinLegs(first: string[], second: string[], at: string): Route {
  // The change station appears once: as the last stop of the first leg.
  const secondTrimmed = second.length > 0 && second[0] === at ? second.slice(1) : second;
  const firstStops = first.length > 0 ? first : [at];
  const stops = [...firstStops, ...secondTrimmed];
  return { stops, change: { afterIndex: firstStops.length - 1, at }, road: false };
}
