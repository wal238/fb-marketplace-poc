/**
 * Facebook Marketplace Category Mappings
 *
 * Maps Kijiji categories to Facebook Marketplace categories.
 * This will need to be expanded based on actual FB category structure.
 */

export const FB_CATEGORIES = {
  // Vehicles
  VEHICLES: {
    name: 'Vehicles',
    subcategories: {
      CARS_TRUCKS: 'Cars & Trucks',
      MOTORCYCLES: 'Motorcycles',
      BOATS: 'Boats',
      POWERSPORTS: 'Powersports',
      RVS_CAMPERS: 'RVs & Campers',
      TRAILERS: 'Trailers'
    }
  },

  // Property Rentals
  PROPERTY_RENTALS: {
    name: 'Property Rentals',
    subcategories: {
      APARTMENTS: 'Apartments & Condos',
      HOUSES: 'Houses',
      ROOMS: 'Rooms',
      STORAGE: 'Storage & Parking',
      VACATION_RENTALS: 'Vacation Rentals'
    }
  },

  // Home & Garden
  HOME_GARDEN: {
    name: 'Home & Garden',
    subcategories: {
      FURNITURE: 'Furniture',
      APPLIANCES: 'Appliances',
      HOME_DECOR: 'Home Decor',
      TOOLS: 'Tools',
      OUTDOOR: 'Outdoor & Garden'
    }
  },

  // Electronics
  ELECTRONICS: {
    name: 'Electronics',
    subcategories: {
      COMPUTERS: 'Computers & Laptops',
      PHONES: 'Cell Phones',
      TABLETS: 'Tablets',
      VIDEO_GAMES: 'Video Games & Consoles',
      CAMERAS: 'Cameras & Photography',
      AUDIO: 'Audio & Stereo'
    }
  },

  // Clothing & Accessories
  CLOTHING: {
    name: 'Clothing & Accessories',
    subcategories: {
      MENS: "Men's Clothing",
      WOMENS: "Women's Clothing",
      SHOES: 'Shoes',
      ACCESSORIES: 'Accessories',
      JEWELRY: 'Jewelry & Watches'
    }
  },

  // Sports & Recreation
  SPORTS: {
    name: 'Sports & Recreation',
    subcategories: {
      EXERCISE: 'Exercise Equipment',
      BIKES: 'Bikes',
      CAMPING: 'Camping & Outdoors',
      GOLF: 'Golf',
      SPORTS_EQUIPMENT: 'Sports Equipment'
    }
  },

  // Hobbies & Crafts
  HOBBIES: {
    name: 'Hobbies & Crafts',
    subcategories: {
      ARTS_CRAFTS: 'Arts & Crafts',
      COLLECTIBLES: 'Collectibles',
      MUSICAL_INSTRUMENTS: 'Musical Instruments',
      BOOKS: 'Books & Magazines'
    }
  },

  // Pet Supplies
  PETS: {
    name: 'Pet Supplies',
    subcategories: {
      DOG_SUPPLIES: 'Dog Supplies',
      CAT_SUPPLIES: 'Cat Supplies',
      FISH_SUPPLIES: 'Fish & Aquarium',
      BIRD_SUPPLIES: 'Bird Supplies',
      OTHER_PETS: 'Other Pet Supplies'
    }
  },

  // Baby & Kids
  BABY_KIDS: {
    name: 'Baby & Kids',
    subcategories: {
      BABY_GEAR: 'Baby Gear',
      TOYS: 'Toys & Games',
      BABY_CLOTHES: 'Baby & Kids Clothing',
      MATERNITY: 'Maternity'
    }
  },

  // Other
  OTHER: {
    name: 'Other',
    subcategories: {
      GENERAL: 'General'
    }
  }
};

/**
 * Map Kijiji category to Facebook category
 * @param {string} kijijiCategory - Kijiji category name
 * @returns {string} Facebook category name
 */
export function mapKijijiToFacebookCategory(kijijiCategory) {
  const mappings = {
    // Vehicles
    'cars-trucks': FB_CATEGORIES.VEHICLES.subcategories.CARS_TRUCKS,
    'motorcycles': FB_CATEGORIES.VEHICLES.subcategories.MOTORCYCLES,
    'boats': FB_CATEGORIES.VEHICLES.subcategories.BOATS,
    'rvs-campers': FB_CATEGORIES.VEHICLES.subcategories.RVS_CAMPERS,

    // Real Estate
    'apartments-condos': FB_CATEGORIES.PROPERTY_RENTALS.subcategories.APARTMENTS,
    'houses-rent': FB_CATEGORIES.PROPERTY_RENTALS.subcategories.HOUSES,
    'room-rentals': FB_CATEGORIES.PROPERTY_RENTALS.subcategories.ROOMS,

    // Home & Garden
    'furniture': FB_CATEGORIES.HOME_GARDEN.subcategories.FURNITURE,
    'appliances': FB_CATEGORIES.HOME_GARDEN.subcategories.APPLIANCES,
    'tools': FB_CATEGORIES.HOME_GARDEN.subcategories.TOOLS,

    // Electronics
    'computers': FB_CATEGORIES.ELECTRONICS.subcategories.COMPUTERS,
    'cell-phones': FB_CATEGORIES.ELECTRONICS.subcategories.PHONES,
    'tablets': FB_CATEGORIES.ELECTRONICS.subcategories.TABLETS,
    'video-games': FB_CATEGORIES.ELECTRONICS.subcategories.VIDEO_GAMES,

    // Clothing
    'mens-clothing': FB_CATEGORIES.CLOTHING.subcategories.MENS,
    'womens-clothing': FB_CATEGORIES.CLOTHING.subcategories.WOMENS,
    'shoes': FB_CATEGORIES.CLOTHING.subcategories.SHOES,

    // Sports
    'bikes': FB_CATEGORIES.SPORTS.subcategories.BIKES,
    'exercise-equipment': FB_CATEGORIES.SPORTS.subcategories.EXERCISE,

    // Hobbies
    'collectibles': FB_CATEGORIES.HOBBIES.subcategories.COLLECTIBLES,
    'musical-instruments': FB_CATEGORIES.HOBBIES.subcategories.MUSICAL_INSTRUMENTS,

    // Pets
    'pets': FB_CATEGORIES.PETS.name,

    // Baby
    'baby-items': FB_CATEGORIES.BABY_KIDS.subcategories.BABY_GEAR,
    'toys-games': FB_CATEGORIES.BABY_KIDS.subcategories.TOYS
  };

  return mappings[kijijiCategory] || FB_CATEGORIES.OTHER.subcategories.GENERAL;
}

/**
 * Get all Facebook categories as flat list
 */
export function getAllFacebookCategories() {
  const categories = [];

  Object.values(FB_CATEGORIES).forEach(category => {
    Object.values(category.subcategories).forEach(subcategory => {
      categories.push(subcategory);
    });
  });

  return categories.sort();
}

/**
 * Search Facebook categories
 */
export function searchCategories(query) {
  const allCategories = getAllFacebookCategories();
  const lowerQuery = query.toLowerCase();

  return allCategories.filter(category =>
    category.toLowerCase().includes(lowerQuery)
  );
}
