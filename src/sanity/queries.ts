export const siteSettingsQuery = `*[_type == "siteSettings"][0] {
  name,
  phoneNumbers,
  email,
  address,
  socials,
  announcementBanner,
  aboutSummary
}`;

export const allPackagesQuery = `*[_type == "tourPackage" && isAvailable != false && bookingStatus != "hidden"] | order(featured desc, sortOrder asc, _createdAt desc) {
  _id,
  title,
  "slug": coalesce(slug.current, packageId),
  packageId,
  destination,
  tourCategories,
  "destinationRef": destinationRef-> {
    "id": _id,
    name,
    "slug": slug.current,
    region,
    searchKeywords
  },
  "yearRef": yearRef-> {
    _id,
    year,
    isActive
  },
  "monthRef": monthRef-> {
    _id,
    monthNumber,
    status,
    isVisible,
    "year": yearRef->year
  },
  "scheduledMonths": *[_type == "tourMonth" && references(^._id) && isVisible != false && status != "hidden" && yearRef->isActive != false] | order(yearRef->year asc, monthNumber asc) {
    _id,
    monthNumber,
    status,
    "year": yearRef->year
  },
  startDate,
  endDate,
  availableSeats,
  bookingStatus,
  searchKeywords,
  duration,
  price,
  originalPrice,
  shortDescription,
  "image": coalesce(image.asset->url, imageUrl, "/images/hero_andaman_1783678485939.png"),
  featured,
  isAvailable,
  rating,
  reviewsCount,
  nextDate,
  stayBreakdown,
  seasonalPricing,
  pricingNote,
  "gallery": coalesce(gallery[].asset->url, galleryUrls, [imageUrl]),
  videoUrl,
  highlights,
  transport,
  accommodation,
  pricingDetails,
  itinerary,
  bookingProcess,
  importantNotes
}`;

export const packageByIdQuery = `*[_type == "tourPackage" && (slug.current == $id || packageId == $id || _id == $id || _id == "tourPackage-" + $id)][0] {
  _id,
  title,
  "slug": coalesce(slug.current, packageId),
  packageId,
  destination,
  tourCategories,
  "destinationRef": destinationRef-> {
    "id": _id,
    name,
    "slug": slug.current,
    region,
    searchKeywords
  },
  "yearRef": yearRef-> {
    _id,
    year,
    isActive
  },
  "monthRef": monthRef-> {
    _id,
    monthNumber,
    status,
    isVisible,
    "year": yearRef->year
  },
  "scheduledMonths": *[_type == "tourMonth" && references(^._id) && isVisible != false && status != "hidden" && yearRef->isActive != false] | order(yearRef->year asc, monthNumber asc) {
    _id,
    monthNumber,
    status,
    "year": yearRef->year
  },
  startDate,
  endDate,
  availableSeats,
  bookingStatus,
  searchKeywords,
  duration,
  price,
  originalPrice,
  shortDescription,
  "image": coalesce(image.asset->url, imageUrl, "/images/hero_andaman_1783678485939.png"),
  featured,
  isAvailable,
  rating,
  reviewsCount,
  nextDate,
  stayBreakdown,
  seasonalPricing,
  pricingNote,
  "gallery": coalesce(gallery[].asset->url, galleryUrls, [imageUrl]),
  videoUrl,
  highlights,
  transport,
  accommodation,
  pricingDetails,
  itinerary,
  bookingProcess,
  importantNotes
}`;

export const homepageQuery = `*[_type == "homepage"][0] {
  title,
  heroSlides[] {
    tagline,
    title,
    subtext,
    "package": packageRef-> {
      _id,
      title,
      "slug": coalesce(slug.current, packageId),
      packageId,
      destination,
      duration,
      price,
      "image": coalesce(image.asset->url, imageUrl),
      seasonalPricing
    },
    "customImageUrl": customImage.asset->url,
    primaryButtonText,
    secondaryButtonText
  },
  promotionalBanner {
    enabled,
    badge,
    headline,
    subtext,
    "package": featuredPackage-> {
      _id,
      title,
      "slug": coalesce(slug.current, packageId),
      packageId,
      duration,
      price,
      seasonalPricing
    },
    ctaText
  },
  popularDestinationsSection {
    heading,
    subtitle,
    "packages": selectedPackages[]-> {
      _id,
      title,
      "slug": coalesce(slug.current, packageId),
      packageId,
      destination,
      duration,
      price,
      "image": coalesce(image.asset->url, imageUrl),
      seasonalPricing
    }
  },
  featuredPackagesSection {
    badge,
    heading,
    subtitle,
    "packages": packages[]-> {
      _id,
      title,
      "slug": coalesce(slug.current, packageId),
      packageId,
      destination,
      duration,
      price,
      "image": coalesce(image.asset->url, imageUrl),
      shortDescription,
      rating,
      reviewsCount,
      seasonalPricing
    }
  },
  whyChooseUsSection[] {
    icon,
    title,
    description
  },
  ctaSection
}`;

export const activeReelsQuery = `*[_type == "facebookReel" && isActive != false] | order(sortOrder asc, _createdAt desc) {
  _id,
  "id": coalesce(packageId, _id),
  title,
  destination,
  facebookUrl,
  "thumbnail": coalesce(thumbnail.asset->url, thumbnailUrl, "/images/hero_andaman_1783678485939.png"),
  views,
  likes,
  duration,
  date,
  sortOrder
}`;

export const galleryItemsQuery = `*[_type == "galleryItem"] | order(sortOrder asc, _createdAt desc) {
  _id,
  "id": _id,
  title,
  "url": coalesce(image.asset->url, imageUrl, "/images/tour-1.jpeg"),
  "alt": coalesce(image.alt, title),
  category
}`;

export const testimonialsQuery = `*[_type == "testimonial" && featured != false] | order(_createdAt desc) {
  _id,
  name,
  location,
  tourPackage,
  rating,
  comment,
  "avatar": avatar.asset->url,
  date
}`;

export const faqsQuery = `*[_type == "faq"] | order(sortOrder asc) {
  _id,
  question,
  answer,
  category
}`;

const monthPackagesProjection = `packages[]-> {
  _id,
  title,
  "slug": coalesce(slug.current, packageId),
  packageId,
  destination,
  tourCategories,
  "destinationRef": destinationRef-> {
    "id": _id,
    name,
    "slug": slug.current,
    region,
    searchKeywords
  },
  startDate,
  endDate,
  availableSeats,
  bookingStatus,
  isAvailable,
  searchKeywords,
  duration,
  price,
  originalPrice,
  shortDescription,
  "image": coalesce(image.asset->url, imageUrl, "/images/hero_andaman_1783678485939.png"),
  featured,
  rating,
  reviewsCount,
  nextDate,
  stayBreakdown,
  seasonalPricing,
  pricingNote
}`;

export const tourYearsQuery = `*[_type == "tourYear" && isActive != false] | order(year asc) {
  _id,
  year,
  title,
  isActive,
  description,
  "months": months[]-> {
    _id,
    monthNumber,
    status,
    isVisible,
    badgeText,
    description,
    "packages": ${monthPackagesProjection}
  }
}`;

export const tourMonthsQuery = `*[_type == "tourMonth" && isVisible != false && status != "hidden"] | order(yearRef->year asc, monthNumber asc) {
  _id,
  monthNumber,
  status,
  isVisible,
  badgeText,
  description,
  "yearId": yearRef->_id,
  "year": yearRef->year,
  "yearActive": yearRef->isActive,
  "packages": ${monthPackagesProjection}
}`;

export const destinationsQuery = `*[_type == "destination" && isActive != false] | order(sortOrder asc, name asc) {
  _id,
  name,
  "slug": slug.current,
  region,
  tagline,
  description,
  "coverImage": coverImage.asset->url,
  bestTimeToVisit,
  topAttractions,
  featured,
  searchKeywords
}`;

export const tourCategoriesQuery = `*[_type == "tourCategory" && isActive != false] | order(sortOrder asc, title asc) {
  _id,
  title,
  key,
  subtitle,
  badge,
  "coverImage": coverImage.asset->url,
  sortOrder
}`;
