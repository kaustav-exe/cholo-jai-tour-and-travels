import type { TourPackage, TourBookingStatus } from '../data/packages';
import type {
  TourYearItem,
  TourMonthItem,
  DestinationItem,
  MonthStatus,
} from '../services/content/contentService';
import { MONTH_NAMES, type MonthName } from './pricing';

export interface CalendarMonthNode {
  key: string; // e.g. "2027-01"
  year: number;
  monthNumber: number; // 1..12
  monthName: MonthName;
  shortMonth: string;
  status: MonthStatus;
  badgeText?: string;
  description?: string;
  tours: TourPackage[];
}

export interface CalendarYearNode {
  year: number;
  title?: string;
  description?: string;
  months: CalendarMonthNode[];
  totalTours: number;
}

export interface DestinationSearchGroup {
  year: number;
  months: Array<{
    monthNumber: number;
    monthName: MonthName;
    tours: TourPackage[];
  }>;
}

export function getMonthNameFromNumber(monthNumber: number): MonthName {
  return MONTH_NAMES[Math.max(0, Math.min(11, monthNumber - 1))] || 'January';
}

export function formatTourDateRange(startDate?: string, endDate?: string): string | null {
  if (!startDate) return null;
  const start = new Date(startDate);
  if (Number.isNaN(start.getTime())) return null;

  const opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' };
  const startStr = start.toLocaleDateString('en-IN', opts);

  if (endDate) {
    const end = new Date(endDate);
    if (!Number.isNaN(end.getTime())) {
      const endStr = end.toLocaleDateString('en-IN', opts);
      return `${startStr} – ${endStr}`;
    }
  }
  return startStr;
}

/**
 * Returns true if a scheduled tour or year-month is strictly in the past.
 */
export function isPastYearMonth(year: number, monthNumber: number, now: Date = new Date()): boolean {
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  return year < currentYear || (year === currentYear && monthNumber < currentMonth);
}

export function isPastTour(pkg: TourPackage, now: Date = new Date()): boolean {
  if (pkg.bookingStatus === 'hidden') return true;
  const todayIso = now.toISOString().slice(0, 10);
  if (pkg.endDate && pkg.endDate < todayIso) return true;
  if (!pkg.endDate && pkg.startDate && pkg.startDate < todayIso) return true;
  if (pkg.travelYear && pkg.travelMonth && isPastYearMonth(pkg.travelYear, pkg.travelMonth, now)) {
    return true;
  }
  return false;
}

/**
 * Sort tours chronologically by startDate, then travelYear/travelMonth, then featured & title.
 */
export function sortToursChronologically(tours: TourPackage[]): TourPackage[] {
  return [...tours].sort((a, b) => {
    const yearA = a.travelYear ?? 9999;
    const yearB = b.travelYear ?? 9999;
    if (yearA !== yearB) return yearA - yearB;

    const monthA = a.travelMonth ?? 99;
    const monthB = b.travelMonth ?? 99;
    if (monthA !== monthB) return monthA - monthB;

    if (a.startDate && b.startDate && a.startDate !== b.startDate) {
      return a.startDate.localeCompare(b.startDate);
    }
    if (a.startDate && !b.startDate) return -1;
    if (!a.startDate && b.startDate) return 1;

    if ((b.featured ? 1 : 0) !== (a.featured ? 1 : 0)) {
      return (b.featured ? 1 : 0) - (a.featured ? 1 : 0);
    }
    return a.title.localeCompare(b.title);
  });
}

/**
 * Builds the dynamic Year -> Month -> Tours tree from Sanity data.
 * - Never hardcodes years or months.
 * - Empty months are only included if explicitly configured in Sanity `tourMonth`.
 * - Hidden years/months and past months/tours are excluded.
 */
export function buildTourCalendar(
  tourYears: TourYearItem[],
  tourMonths: TourMonthItem[],
  packages: TourPackage[],
  now: Date = new Date()
): CalendarYearNode[] {
  const yearMap = new Map<number, CalendarYearNode>();

  const ensureYear = (year: number, meta?: Partial<TourYearItem>): CalendarYearNode => {
    let node = yearMap.get(year);
    if (!node) {
      node = {
        year,
        title: meta?.title,
        description: meta?.description,
        months: [],
        totalTours: 0,
      };
      yearMap.set(year, node);
    } else if (meta) {
      node.title = node.title || meta.title;
      node.description = node.description || meta.description;
    }
    return node;
  };

  // 1. Register explicitly configured active years
  for (const y of tourYears) {
    if (y.isActive !== false && y.year >= now.getFullYear()) {
      ensureYear(y.year, y);
    }
  }

  // Track configured months by "YYYY-MM"
  const monthMap = new Map<string, CalendarMonthNode>();

  // Combine months embedded inside TourYear.months[] and standalone TourMonth documents
  const combinedMonths: TourMonthItem[] = [
    ...tourYears.flatMap((y) => (y.isActive !== false ? y.months || [] : [])),
    ...tourMonths,
  ];

  // 2. Register explicitly configured visible months (including Coming Soon with 0 tours)
  for (const m of combinedMonths) {
    if (!m.isVisible || m.status === 'hidden') continue;
    if (isPastYearMonth(m.year, m.monthNumber, now)) continue;

    const yearNode = ensureYear(m.year);
    const key = `${m.year}-${String(m.monthNumber).padStart(2, '0')}`;
    const monthName = getMonthNameFromNumber(m.monthNumber);

    let monthNode = monthMap.get(key);
    if (!monthNode) {
      monthNode = {
        key,
        year: m.year,
        monthNumber: m.monthNumber,
        monthName,
        shortMonth: monthName.slice(0, 3),
        status: m.status,
        badgeText: m.badgeText,
        description: m.description,
        tours: [],
      };
      monthMap.set(key, monthNode);
      yearNode.months.push(monthNode);
    } else {
      monthNode.badgeText = monthNode.badgeText || m.badgeText;
      monthNode.description = monthNode.description || m.description;
    }

    const seenIds = new Set(monthNode.tours.map((t) => t.id));
    for (const mp of m.packages || []) {
      if (!mp || !mp.id || seenIds.has(mp.id)) continue;
      if (mp.bookingStatus === 'hidden') continue;
      seenIds.add(mp.id);
      monthNode.tours.push({
        ...mp,
        travelYear: m.year,
        travelMonth: m.monthNumber,
      });
    }
  }

  // 3. Assign upcoming scheduled tours to their Year & Month automatically (supporting both monthRef & scheduledMonths)
  for (const pkg of packages) {
    if (isPastTour(pkg, now)) continue;
    if (pkg.monthStatus === 'hidden') continue;

    const targets: Array<{ year: number; month: number }> = [];
    if (pkg.scheduledMonths && pkg.scheduledMonths.length > 0) {
      for (const sm of pkg.scheduledMonths) {
        if (!isPastYearMonth(sm.year, sm.monthNumber, now) && sm.status !== 'hidden') {
          targets.push({ year: sm.year, month: sm.monthNumber });
        }
      }
    }
    if (pkg.travelYear && pkg.travelMonth) {
      if (!targets.some((t) => t.year === pkg.travelYear && t.month === pkg.travelMonth)) {
        targets.push({ year: pkg.travelYear, month: pkg.travelMonth });
      }
    }

    for (const target of targets) {
      const key = `${target.year}-${String(target.month).padStart(2, '0')}`;
      let monthNode = monthMap.get(key);

      if (!monthNode) {
        const yearNode = ensureYear(target.year);
        const monthName = getMonthNameFromNumber(target.month);
        monthNode = {
          key,
          year: target.year,
          monthNumber: target.month,
          monthName,
          shortMonth: monthName.slice(0, 3),
          status: 'available',
          tours: [],
        };
        monthMap.set(key, monthNode);
        yearNode.months.push(monthNode);
      }

      if (!monthNode.tours.some((existing) => existing.id === pkg.id)) {
        monthNode.tours.push({
          ...pkg,
          travelYear: target.year,
          travelMonth: target.month,
        });
      }
    }
  }

  // 4. Sort years ascending, months ascending, tours chronologically
  const sortedYears = Array.from(yearMap.values())
    .map((yNode) => {
      yNode.months = yNode.months
        .filter((m) => m.tours.length > 0 || m.status === 'coming_soon' || m.status === 'available' || m.status === 'fully_booked')
        .sort((a, b) => a.monthNumber - b.monthNumber)
        .map((m) => ({
          ...m,
          tours: sortToursChronologically(m.tours),
        }));

      yNode.totalTours = yNode.months.reduce((sum, m) => sum + m.tours.length, 0);
      return yNode;
    })
    .filter((yNode) => yNode.months.length > 0)
    .sort((a, b) => a.year - b.year);

  // 5. If no Tour Years / Tour Months have been configured in Sanity yet,
  // dynamically generate the upcoming 7 months from `now` using existing active packages
  // so the Year & Month card grid is immediately usable.
  if (sortedYears.length === 0 && tourYears.length === 0 && tourMonths.length === 0 && packages.length > 0) {
    const activePackages = sortToursChronologically(packages.filter((p) => p.bookingStatus !== 'hidden'));
    const fallbackYearMap = new Map<number, CalendarYearNode>();

    for (let offset = 0; offset < 7; offset++) {
      const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + offset, 1));
      const yr = d.getUTCFullYear();
      const mNum = d.getUTCMonth() + 1;
      const mName = getMonthNameFromNumber(mNum);
      const key = `${yr}-${String(mNum).padStart(2, '0')}`;

      let yNode = fallbackYearMap.get(yr);
      if (!yNode) {
        yNode = { year: yr, months: [], totalTours: 0 };
        fallbackYearMap.set(yr, yNode);
      }

      // Include packages that have seasonalPricing for this month, or all active packages if none specify seasonalPricing
      const monthTours = activePackages.filter(
        (pkg) => !pkg.seasonalPricing || typeof pkg.seasonalPricing[mName] === 'number'
      );

      yNode.months.push({
        key,
        year: yr,
        monthNumber: mNum,
        monthName: mName,
        shortMonth: mName.slice(0, 3),
        status: monthTours.length > 0 ? 'available' : 'coming_soon',
        tours: monthTours,
      });
      yNode.totalTours += monthTours.length;
    }

    return Array.from(fallbackYearMap.values()).sort((a, b) => a.year - b.year);
  }

  return sortedYears;
}

/**
 * Builds searchable text for a package (destination, region, title, keywords, highlights).
 */
export function getPackageSearchText(pkg: TourPackage): string {
  const parts = [
    pkg.destination,
    pkg.destinationRef?.name,
    pkg.destinationRef?.region,
    ...(pkg.destinationRef?.searchKeywords || []),
    pkg.title,
    pkg.shortDescription,
    ...(pkg.searchKeywords || []),
    ...(pkg.highlights || []),
  ];
  return parts.filter(Boolean).join(' ').toLowerCase();
}

/**
 * Collects unique destination suggestion chips from Sanity destinations + packages.
 */
export function getDestinationSuggestions(
  destinations: DestinationItem[],
  packages: TourPackage[]
): string[] {
  const seen = new Map<string, string>();

  for (const d of destinations) {
    if (d.name) {
      seen.set(d.name.toLowerCase().trim(), d.name.trim());
    }
  }

  for (const pkg of packages) {
    const raw = pkg.destinationRef?.name || pkg.destination;
    if (!raw) continue;
    // Extract primary place name before comma (e.g., "Andaman Islands, India" -> "Andaman Islands")
    const primary = raw.split(',')[0].trim();
    if (primary && !seen.has(primary.toLowerCase())) {
      seen.set(primary.toLowerCase(), primary);
    }
  }

  return Array.from(seen.values());
}

/**
 * Human-readable label for booking status
 */
export function getStatusLabel(status?: TourBookingStatus | MonthStatus): string {
  switch (status) {
    case 'coming_soon':
      return 'Coming Soon';
    case 'fully_booked':
      return 'Sold Out';
    case 'filling_fast':
      return 'Fast Booking';
    case 'hidden':
      return 'Hidden';
    default:
      return 'Booking Available';
  }
}
