import { sanityClient, isSanityConfigured } from '../../sanity/client';
import {
  siteSettingsQuery,
  allPackagesQuery,
  packageByIdQuery,
  homepageQuery,
  activeReelsQuery,
  galleryItemsQuery,
  testimonialsQuery,
  faqsQuery,
  tourYearsQuery,
  tourMonthsQuery,
  tourCategoriesQuery,
  destinationsQuery,
} from '../../sanity/queries';
import { packages as staticPackages, type TourPackage } from '../../data/packages';
import { siteConfig as staticSiteConfig, aboutData as staticAboutData } from '../../data/siteConfig';
import { facebookReels as staticFacebookReels, type FacebookReel } from '../../data/facebookReels';
import { galleryImages as staticGalleryImages, type GalleryImage } from '../../data/gallery';

export interface HomepageData {
  title?: string;
  heroSlides?: Array<{
    tagline?: string;
    title?: string;
    subtext?: string;
    package?: any;
    customImageUrl?: string;
    primaryButtonText?: string;
    secondaryButtonText?: string;
  }>;
  promotionalBanner?: {
    enabled?: boolean;
    badge?: string;
    headline?: string;
    subtext?: string;
    package?: any;
    ctaText?: string;
  };
  popularDestinationsSection?: {
    heading?: string;
    subtitle?: string;
    packages?: any[];
  };
  featuredPackagesSection?: {
    badge?: string;
    heading?: string;
    subtitle?: string;
    packages?: any[];
  };
  whyChooseUsSection?: Array<{
    icon?: string;
    title?: string;
    description?: string;
  }>;
  ctaSection?: {
    heading?: string;
    subheading?: string;
    buttonText?: string;
    whatsappMessage?: string;
  };
}

export interface SiteSettingsData {
  name: string;
  phoneNumbers: string[];
  email: string;
  address: string;
  socials: {
    whatsapp?: string;
    facebook?: string;
    instagram?: string;
    twitter?: string;
    youtube?: string;
  };
  announcementBanner?: {
    enabled?: boolean;
    headline?: string;
    subtext?: string;
    buttonText?: string;
    buttonLink?: string;
  };
  aboutSummary?: {
    mission?: string;
    vision?: string;
    experienceYears?: string;
    stats?: Array<{ label: string; value: string }>;
  };
}

export interface TourYearItem {
  id: string;
  year: number;
  title?: string;
  isActive: boolean;
  description?: string;
  months?: TourMonthItem[];
}

export type MonthStatus = 'available' | 'coming_soon' | 'fully_booked' | 'hidden';

export interface TourMonthItem {
  id: string;
  yearId: string;
  year: number;
  monthNumber: number;
  status: MonthStatus;
  isVisible: boolean;
  badgeText?: string;
  description?: string;
  packages?: TourPackage[];
}

export interface TourCategoryItem {
  id: string;
  key: string;
  title: string;
  subtitle?: string;
  badge?: string;
  coverImage?: string;
}

export const DEFAULT_TOUR_CATEGORIES: TourCategoryItem[] = [
  {
    id: 'cat-special-group',
    key: 'special_group',
    title: 'Special Group Tour',
    subtitle: 'Curated seasonal & Puja special departures',
    badge: 'Popular',
  },
  {
    id: 'cat-couple',
    key: 'couple',
    title: 'Couple Tour Package',
    subtitle: 'Romantic getaways & honeymoon escapes',
    badge: 'Honeymoon',
  },
  {
    id: 'cat-group',
    key: 'group',
    title: 'Group Tour Packages',
    subtitle: 'Fixed departure family & group tours',
    badge: 'Best Value',
  },
  {
    id: 'cat-private-group',
    key: 'private_group',
    title: 'Private Group Packages',
    subtitle: 'Customized trips for families & corporates',
    badge: 'Custom',
  },
];

export interface DestinationItem {
  id: string;
  name: string;
  slug?: string;
  region?: string;
  tagline?: string;
  description?: string;
  coverImage?: string;
  bestTimeToVisit?: string;
  topAttractions?: string[];
  featured?: boolean;
  searchKeywords?: string[];
}

function mapSanityPackage(pkg: any): TourPackage {
  const parsedStart = pkg.startDate ? new Date(pkg.startDate) : null;
  const validStart = parsedStart && !Number.isNaN(parsedStart.getTime()) ? parsedStart : null;
  const scheduledMonths = Array.isArray(pkg.scheduledMonths)
    ? pkg.scheduledMonths
        .filter((m: any) => typeof m.year === 'number' && typeof m.monthNumber === 'number')
        .map((m: any) => ({
          year: m.year,
          monthNumber: m.monthNumber,
          status: m.status,
        }))
    : undefined;

  const firstScheduled = scheduledMonths && scheduledMonths.length > 0 ? scheduledMonths[0] : undefined;
  const travelYear =
    pkg.yearRef?.year ??
    pkg.monthRef?.year ??
    firstScheduled?.year ??
    (validStart ? validStart.getUTCFullYear() : undefined);
  const travelMonth =
    pkg.monthRef?.monthNumber ??
    firstScheduled?.monthNumber ??
    (validStart ? validStart.getUTCMonth() + 1 : undefined);

  return {
    id: pkg.slug || pkg.packageId || pkg._id,
    title: pkg.title,
    destination: pkg.destinationRef?.name || pkg.destination,
    duration: pkg.duration,
    price: pkg.price,
    originalPrice: pkg.originalPrice,
    image: pkg.image || '/images/hero_andaman_1783678485939.png',
    shortDescription: pkg.shortDescription || '',
    featured: pkg.featured ?? false,
    tourCategories: Array.isArray(pkg.tourCategories) ? pkg.tourCategories : [],
    travelYear,
    travelMonth,
    scheduledMonths,
    monthId: pkg.monthRef?._id,
    yearId: pkg.yearRef?._id,
    monthStatus: pkg.monthRef?.status,
    startDate: pkg.startDate,
    endDate: pkg.endDate,
    availableSeats: pkg.availableSeats,
    bookingStatus: pkg.bookingStatus || 'available',
    searchKeywords: pkg.searchKeywords || [],
    destinationRef: pkg.destinationRef
      ? {
          id: pkg.destinationRef.id,
          name: pkg.destinationRef.name,
          slug: pkg.destinationRef.slug,
          region: pkg.destinationRef.region,
          searchKeywords: pkg.destinationRef.searchKeywords || [],
        }
      : undefined,
    rating: pkg.rating ?? 4.8,
    reviewsCount: pkg.reviewsCount ?? 120,
    nextDate: pkg.nextDate ?? 'Available on Booking',
    stayBreakdown: pkg.stayBreakdown,
    seasonalPricing: pkg.seasonalPricing,
    pricingNote: pkg.pricingNote,
    gallery: pkg.gallery?.length ? pkg.gallery : [pkg.image],
    videoUrl: pkg.videoUrl,
    highlights: pkg.highlights,
    transport: pkg.transport,
    accommodation: pkg.accommodation,
    pricingDetails: pkg.pricingDetails,
    itinerary: pkg.itinerary,
    bookingProcess: pkg.bookingProcess,
    importantNotes: pkg.importantNotes,
  };
}

function mapSanityMonth(m: any, fallbackYear?: number, fallbackYearId?: string): TourMonthItem | null {
  const yr = typeof m?.year === 'number' ? m.year : fallbackYear;
  if (!m || typeof yr !== 'number' || typeof m.monthNumber !== 'number') return null;
  if (m.yearActive === false || m.isVisible === false || m.status === 'hidden') return null;

  return {
    id: m._id,
    yearId: m.yearId || fallbackYearId || '',
    year: yr,
    monthNumber: m.monthNumber,
    status: (m.status || 'available') as MonthStatus,
    isVisible: m.isVisible !== false,
    badgeText: m.badgeText,
    description: m.description,
    packages: Array.isArray(m.packages)
      ? m.packages
          .filter((p: any) => p && p.isAvailable !== false && p.bookingStatus !== 'hidden')
          .map(mapSanityPackage)
      : [],
  };
}

export class ContentService {
  /**
   * Fetch Homepage CMS sections
   */
  static async getHomepage(): Promise<HomepageData | null> {
    if (isSanityConfigured && sanityClient) {
      try {
        const data = await sanityClient.fetch(homepageQuery);
        if (data) return data;
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for homepage:', err);
      }
    }
    return null;
  }

  /**
   * Fetch site settings with static fallback
   */
  static async getSiteSettings(): Promise<SiteSettingsData> {
    if (isSanityConfigured && sanityClient) {
      try {
        const data = await sanityClient.fetch(siteSettingsQuery);
        if (data && data.name) {
          return {
            name: data.name || staticSiteConfig.name,
            phoneNumbers: data.phoneNumbers?.length ? data.phoneNumbers : staticSiteConfig.phoneNumbers,
            email: data.email || staticSiteConfig.email,
            address: data.address || staticSiteConfig.address,
            socials: { ...staticSiteConfig.socials, ...data.socials },
            announcementBanner: data.announcementBanner,
            aboutSummary: data.aboutSummary || {
              mission: staticAboutData.mission,
              vision: staticAboutData.vision,
              experienceYears: "10+",
              stats: staticAboutData.stats,
            },
          };
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for siteSettings, using static fallback:', err);
      }
    }

    return {
      name: staticSiteConfig.name,
      phoneNumbers: staticSiteConfig.phoneNumbers,
      email: staticSiteConfig.email,
      address: staticSiteConfig.address,
      socials: staticSiteConfig.socials,
      aboutSummary: {
        mission: staticAboutData.mission,
        vision: staticAboutData.vision,
        experienceYears: "10+",
        stats: staticAboutData.stats,
      },
    };
  }

  /**
   * Fetch all tour packages with static fallback
   */
  static async getAllPackages(): Promise<TourPackage[]> {
    if (isSanityConfigured && sanityClient) {
      try {
        const cmsPackages = await sanityClient.fetch(allPackagesQuery);
        if (cmsPackages && cmsPackages.length > 0) {
          return cmsPackages.map(mapSanityPackage);
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for packages, using static fallback:', err);
      }
    }

    return staticPackages;
  }

  /**
   * Fetch single tour package by slug / ID
   */
  static async getPackageById(id: string): Promise<TourPackage | undefined> {
    if (isSanityConfigured && sanityClient) {
      try {
        const pkg = await sanityClient.fetch(packageByIdQuery, { id });
        if (pkg) {
          return mapSanityPackage(pkg);
        }
      } catch (err) {
        console.warn(`[ContentService] Sanity fetch failed for package "${id}", using static fallback:`, err);
      }
    }

    return staticPackages.find((p) => p.id === id);
  }

  /**
   * Fetch Facebook Reels
   */
  static async getFacebookReels(): Promise<FacebookReel[]> {
    if (isSanityConfigured && sanityClient) {
      try {
        const reels = await sanityClient.fetch(activeReelsQuery);
        if (reels && reels.length > 0) {
          return reels.map((r: any) => ({
            id: r.id || r._id,
            title: r.title,
            destination: r.destination,
            thumbnail: r.thumbnail || '/images/hero_andaman_1783678485939.png',
            facebookUrl: r.facebookUrl,
            views: r.views || '10K+',
            likes: r.likes || '1K+',
            duration: r.duration || '0:30',
            date: r.date || 'Recent Reel',
          }));
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for facebookReels, using static fallback:', err);
      }
    }

    return staticFacebookReels;
  }

  /**
   * Fetch Gallery Images
   */
  static async getGalleryImages(): Promise<GalleryImage[]> {
    if (isSanityConfigured && sanityClient) {
      try {
        const items = await sanityClient.fetch(galleryItemsQuery);
        if (items && items.length > 0) {
          return items.map((g: any) => ({
            id: g.id || g._id,
            url: g.url || '/images/tour-1.jpeg',
            alt: g.alt || g.title || 'Tour photo',
          }));
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for gallery, using static fallback:', err);
      }
    }

    return staticGalleryImages;
  }

  /**
   * Fetch Testimonials
   */
  static async getTestimonials() {
    if (isSanityConfigured && sanityClient) {
      try {
        const reviews = await sanityClient.fetch(testimonialsQuery);
        if (reviews && reviews.length > 0) return reviews;
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for testimonials:', err);
      }
    }

    return [
      {
        name: "Anirban Mukherjee",
        location: "Kolkata",
        tourPackage: "Tropical Andaman Tour",
        rating: 5,
        comment: "Our Andaman tour with Cholo Jai was organized flawlessly. Flight tickets, cruise to Havelock, hotel stays and Bengali meals were top-notch!",
      },
      {
        name: "Debolina Sen",
        location: "Howrah",
        tourPackage: "Kashmir Paradise Tour",
        rating: 5,
        comment: "Gulmarg snow gondola ride and Dal lake houseboat stay were magical. Truly dependable family travel organizers.",
      },
      {
        name: "Rajarshi Ghosh",
        location: "Salt Lake, Kolkata",
        tourPackage: "North Sikkim & Gangtok",
        rating: 5,
        comment: "Zero Point and Gurudongmar Lake trip was smooth and memorable. Great driver and courteous staff.",
      }
    ];
  }

  /**
   * Fetch FAQs
   */
  static async getFaqs() {
    if (isSanityConfigured && sanityClient) {
      try {
        const faqs = await sanityClient.fetch(faqsQuery);
        if (faqs && faqs.length > 0) return faqs;
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for FAQs:', err);
      }
    }

    return [
      {
        question: "How do I book a tour package?",
        answer: "You can click on any package card or 'Book on WhatsApp' button to connect directly with our travel consultant, or call us directly at 9830905332.",
        category: "booking",
      },
      {
        question: "Are flights and vehicle transfers included?",
        answer: "Yes, major long-distance packages like Andaman include roundtrip Kolkata flights and dedicated AC vehicles for all local sightseeing.",
        category: "general",
      },
      {
        question: "Can itineraries be customized for private groups?",
        answer: "Absolutely! We customize itineraries, hotel categories, and durations for families, couples, and corporate groups.",
        category: "general",
      }
    ];
  }

  /**
   * Fetch active Tour Years from Sanity
   */
  static async getTourYears(): Promise<TourYearItem[]> {
    if (isSanityConfigured && sanityClient) {
      try {
        const years = await sanityClient.fetch(tourYearsQuery);
        if (Array.isArray(years)) {
          return years
            .filter((y: any) => typeof y.year === 'number' && y.isActive !== false)
            .map((y: any) => ({
              id: y._id,
              year: y.year,
              title: y.title,
              isActive: y.isActive !== false,
              description: y.description,
              months: Array.isArray(y.months)
                ? y.months
                    .map((m: any) => mapSanityMonth(m, y.year, y._id))
                    .filter((m: TourMonthItem | null): m is TourMonthItem => m !== null)
                : [],
            }));
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for tourYears:', err);
      }
    }
    return [];
  }

  /**
   * Fetch visible Tour Months from Sanity
   */
  static async getTourMonths(): Promise<TourMonthItem[]> {
    if (isSanityConfigured && sanityClient) {
      try {
        const months = await sanityClient.fetch(tourMonthsQuery);
        if (Array.isArray(months)) {
          return months
            .map((m: any) => mapSanityMonth(m))
            .filter((m: TourMonthItem | null): m is TourMonthItem => m !== null);
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for tourMonths:', err);
      }
    }
    return [];
  }

  /**
   * Fetch active Tour Categories from Sanity (with 4-category default fallback)
   */
  static async getTourCategories(): Promise<TourCategoryItem[]> {
    if (isSanityConfigured && sanityClient) {
      try {
        const categories = await sanityClient.fetch(tourCategoriesQuery);
        if (Array.isArray(categories) && categories.length > 0) {
          return categories.map((c: any) => ({
            id: c._id,
            key: c.key || c._id,
            title: c.title,
            subtitle: c.subtitle,
            badge: c.badge,
            coverImage: c.coverImage,
          }));
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for tourCategories:', err);
      }
    }
    return DEFAULT_TOUR_CATEGORIES;
  }

  /**
   * Fetch active Destinations from Sanity (with package-derived fallback)
   */
  static async getDestinations(): Promise<DestinationItem[]> {
    if (isSanityConfigured && sanityClient) {
      try {
        const destinations = await sanityClient.fetch(destinationsQuery);
        if (Array.isArray(destinations) && destinations.length > 0) {
          return destinations.map((d: any) => ({
            id: d._id,
            name: d.name,
            slug: d.slug,
            region: d.region,
            tagline: d.tagline,
            description: d.description,
            coverImage: d.coverImage,
            bestTimeToVisit: d.bestTimeToVisit,
            topAttractions: d.topAttractions || [],
            featured: d.featured ?? false,
            searchKeywords: d.searchKeywords || [],
          }));
        }
      } catch (err) {
        console.warn('[ContentService] Sanity fetch failed for destinations:', err);
      }
    }
    return [];
  }
}
