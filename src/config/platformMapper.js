/**
 * Platform Field Mapper
 *
 * Maps fields between Kijiji and Facebook Marketplace.
 * Handles data transformation and field-specific conversions.
 */

import { mapKijijiToFacebookCategory } from './fbCategories.js';

/**
 * Map Kijiji listing data to Facebook Marketplace format
 * @param {Object} kijijiData - Kijiji listing data
 * @returns {Object} Facebook-compatible listing data
 */
export function mapKijijiToFacebook(kijijiData) {
  const fbData = {
    title: mapTitle(kijijiData.title),
    price: mapPrice(kijijiData.price),
    description: mapDescription(kijijiData.description),
    category: mapKijijiToFacebookCategory(kijijiData.category),
    condition: mapCondition(kijijiData.condition),
    location: mapLocation(kijijiData.location),
    images: kijijiData.images || [],

    // FB-specific fields that need user input
    _requiresUserInput: {
      delivery: true, // Local pickup, shipping options
      meetupPreferences: true
    }
  };

  // Add category-specific fields
  if (isVehicleCategory(kijijiData.category)) {
    fbData.vehicleDetails = mapVehicleDetails(kijijiData);
  }

  return fbData;
}

/**
 * Map Facebook listing data to Kijiji format
 * @param {Object} fbData - Facebook listing data
 * @returns {Object} Kijiji-compatible listing data
 */
export function mapFacebookToKijiji(fbData) {
  // TODO: Implement reverse mapping for FB → Kijiji cross-posting
  return {
    title: fbData.title,
    price: fbData.price,
    description: fbData.description,
    category: null, // Would need reverse category mapping
    location: fbData.location,
    images: fbData.images
  };
}

// ============================================================================
// FIELD-SPECIFIC MAPPERS
// ============================================================================

/**
 * Map title (apply FB title constraints)
 */
function mapTitle(title) {
  if (!title) return '';

  // FB Marketplace title max length is typically 100 characters
  const maxLength = 100;

  if (title.length > maxLength) {
    return title.substring(0, maxLength - 3) + '...';
  }

  return title;
}

/**
 * Map price (ensure numeric and within FB limits)
 */
function mapPrice(price) {
  if (!price) return '';

  // Remove currency symbols and commas
  const numericPrice = price.toString().replace(/[$,]/g, '');

  // Convert to number
  const priceNumber = parseFloat(numericPrice);

  // FB Marketplace price constraints
  if (isNaN(priceNumber) || priceNumber < 0) {
    return '';
  }

  // Return as string without decimals if whole number
  return Number.isInteger(priceNumber) ? priceNumber.toString() : priceNumber.toFixed(2);
}

/**
 * Map description (apply FB description constraints)
 */
function mapDescription(description) {
  if (!description) return '';

  // FB Marketplace description max length
  const maxLength = 10000;

  if (description.length > maxLength) {
    return description.substring(0, maxLength - 50) + '... (continued)';
  }

  return description;
}

/**
 * Map condition field
 */
function mapCondition(condition) {
  if (!condition) return 'Used - Good'; // Default

  const conditionMap = {
    'new': 'New',
    'like new': 'Used - Like New',
    'excellent': 'Used - Like New',
    'good': 'Used - Good',
    'fair': 'Used - Fair',
    'used': 'Used - Good'
  };

  const lowerCondition = condition.toLowerCase();

  // Try exact match first
  if (conditionMap[lowerCondition]) {
    return conditionMap[lowerCondition];
  }

  // Try partial match
  for (const [key, value] of Object.entries(conditionMap)) {
    if (lowerCondition.includes(key)) {
      return value;
    }
  }

  return 'Used - Good'; // Default
}

/**
 * Map location field
 */
function mapLocation(location) {
  if (!location) return '';

  // FB expects "City, State" format for US
  // "City, Province" for Canada

  // If location is already in correct format, return as-is
  if (location.match(/^[A-Za-z\s]+,\s*[A-Z]{2}$/)) {
    return location;
  }

  // Try to extract city and state/province
  // This is simplified - real implementation would need more robust parsing
  return location;
}

/**
 * Map vehicle-specific details
 */
function mapVehicleDetails(kijijiData) {
  const details = {};

  // Extract common vehicle fields from Kijiji
  if (kijijiData.year) details.year = kijijiData.year;
  if (kijijiData.make) details.make = kijijiData.make;
  if (kijijiData.model) details.model = kijijiData.model;
  if (kijijiData.mileage) details.mileage = kijijiData.mileage;
  if (kijijiData.transmission) details.transmission = kijijiData.transmission;
  if (kijijiData.fuelType) details.fuelType = kijijiData.fuelType;
  if (kijijiData.vin) details.vin = kijijiData.vin;

  return details;
}

/**
 * Check if category is vehicle-related
 */
function isVehicleCategory(category) {
  const vehicleCategories = [
    'cars-trucks',
    'motorcycles',
    'boats',
    'rvs-campers',
    'powersports'
  ];

  return vehicleCategories.includes(category);
}

// ============================================================================
// FIELD VALIDATION
// ============================================================================

/**
 * Validate mapped data before submitting to FB
 */
export function validateFacebookData(fbData) {
  const errors = [];

  // Required fields
  if (!fbData.title || fbData.title.length < 3) {
    errors.push('Title must be at least 3 characters');
  }

  if (fbData.title && fbData.title.length > 100) {
    errors.push('Title must be 100 characters or less');
  }

  if (!fbData.price || parseFloat(fbData.price) < 0) {
    errors.push('Price must be a positive number');
  }

  if (!fbData.description || fbData.description.length < 10) {
    errors.push('Description must be at least 10 characters');
  }

  if (!fbData.category) {
    errors.push('Category is required');
  }

  if (!fbData.location) {
    errors.push('Location is required');
  }

  // Images
  if (!fbData.images || fbData.images.length === 0) {
    errors.push('At least one image is required');
  }

  if (fbData.images && fbData.images.length > 10) {
    errors.push('Maximum 10 images allowed');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Get fields that require manual user input for cross-posting
 * @param {Object} kijijiData - Kijiji data
 * @returns {Array} List of fields needing user input
 */
export function getRequiredUserInputFields(kijijiData) {
  const requiredFields = [];

  // Check if category can be auto-mapped
  const fbCategory = mapKijijiToFacebookCategory(kijijiData.category);
  if (fbCategory === 'General') {
    requiredFields.push({
      field: 'category',
      reason: 'Could not auto-map category from Kijiji',
      type: 'select'
    });
  }

  // Location might need refinement
  if (!kijijiData.location || !kijijiData.location.match(/^[A-Za-z\s]+,\s*[A-Z]{2}$/)) {
    requiredFields.push({
      field: 'location',
      reason: 'Location needs to be in "City, State" format',
      type: 'location_autocomplete'
    });
  }

  // FB-specific fields always needed
  requiredFields.push({
    field: 'delivery',
    reason: 'Specify delivery options (local pickup, shipping)',
    type: 'checkbox_group'
  });

  return requiredFields;
}

/**
 * Merge user-provided FB-specific data with mapped Kijiji data
 */
export function mergeFacebookSpecificData(mappedData, userInput) {
  return {
    ...mappedData,
    ...userInput,
    _merged: true
  };
}
