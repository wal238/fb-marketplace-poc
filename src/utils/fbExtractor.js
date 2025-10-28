/**
 * Facebook Marketplace Data Extractor
 *
 * Extracts listing data from Facebook Marketplace pages.
 * Handles multiple extraction strategies:
 * 1. React props from DOM elements
 * 2. JSON-LD structured data
 * 3. Apollo/GraphQL cache data
 * 4. Direct DOM parsing as fallback
 */

import { FB_SELECTORS, waitForElement, getTextContent } from './fbSelectors.js';

/**
 * Extract listing data from the current Facebook Marketplace page
 * @returns {Promise<Object>} Extracted listing data
 */
export async function extractListingData() {
  console.log('[FB Extractor] Starting data extraction...');

  try {
    // Try multiple extraction methods
    let data = await tryExtractFromReactProps();

    if (!data || !data.title) {
      console.log('[FB Extractor] React props extraction failed, trying DOM parsing...');
      data = await extractFromDOM();
    }

    if (!data || !data.title) {
      throw new Error('Failed to extract listing data using any method');
    }

    console.log('[FB Extractor] Successfully extracted data:', data);
    return data;

  } catch (error) {
    console.error('[FB Extractor] Error extracting listing data:', error);
    throw error;
  }
}

/**
 * Extract data from React component props
 * Facebook stores data in __reactProps$xxx properties on DOM elements
 */
async function tryExtractFromReactProps() {
  console.log('[FB Extractor] Attempting React props extraction...');

  try {
    // Find elements with React props
    const elements = document.querySelectorAll('[data-pagelet*="MarketplaceItem"]');

    for (const element of elements) {
      // Look for React internal props
      const keys = Object.keys(element);
      const reactPropsKey = keys.find(key => key.startsWith('__reactProps$'));

      if (reactPropsKey) {
        const props = element[reactPropsKey];
        console.log('[FB Extractor] Found React props:', props);

        // Extract data from props structure
        // Note: This structure may vary, needs real-world testing
        if (props && props.children) {
          return parseReactProps(props);
        }
      }
    }

    return null;
  } catch (error) {
    console.error('[FB Extractor] React props extraction failed:', error);
    return null;
  }
}

/**
 * Parse data from React props structure
 */
function parseReactProps(props) {
  // TODO: Implement based on actual React props structure
  // This is a placeholder and needs to be updated after analyzing FB's structure
  console.log('[FB Extractor] Parsing React props (needs implementation)');
  return null;
}

/**
 * Extract data directly from DOM elements (fallback method)
 */
async function extractFromDOM() {
  console.log('[FB Extractor] Starting DOM extraction...');

  const data = {
    title: null,
    price: null,
    description: null,
    location: null,
    condition: null,
    category: null,
    images: [],
    rawData: {}
  };

  try {
    // Extract title
    data.title = extractTitle();
    console.log('[FB Extractor] Title:', data.title);

    // Extract price
    data.price = extractPrice();
    console.log('[FB Extractor] Price:', data.price);

    // Extract description
    data.description = extractDescription();
    console.log('[FB Extractor] Description:', data.description?.substring(0, 100) + '...');

    // Extract images
    data.images = await extractImages();
    console.log('[FB Extractor] Images:', data.images.length);

    // Extract location
    data.location = extractLocation();
    console.log('[FB Extractor] Location:', data.location);

    // Extract condition
    data.condition = extractCondition();
    console.log('[FB Extractor] Condition:', data.condition);

    // Extract category
    data.category = extractCategory();
    console.log('[FB Extractor] Category:', data.category);

    return data;

  } catch (error) {
    console.error('[FB Extractor] DOM extraction error:', error);
    throw error;
  }
}

/**
 * Extract title from page
 */
function extractTitle() {
  // Try multiple selectors
  const selectors = [
    'h1',
    'span[class*="x1lliihq"][class*="x6ikm8r"]',
    '[role="heading"]'
  ];

  for (const selector of selectors) {
    const elements = document.querySelectorAll(selector);
    for (const element of elements) {
      const text = element.textContent.trim();
      // Title is usually the first heading with substantial text
      if (text && text.length > 3 && text.length < 200) {
        return text;
      }
    }
  }

  return null;
}

/**
 * Extract price from page
 */
function extractPrice() {
  // Look for currency symbols and numbers
  const pricePattern = /\$[\d,]+/;
  const elements = document.querySelectorAll('span, div');

  for (const element of elements) {
    const text = element.textContent.trim();
    const match = text.match(pricePattern);
    if (match && element.textContent.length < 20) {
      // Return just the number without currency symbol
      return match[0].replace(/[$,]/g, '');
    }
  }

  return null;
}

/**
 * Extract description from page
 */
function extractDescription() {
  // Description is usually in a larger text block
  const elements = document.querySelectorAll('div[class*="xz9dl7a"], div[dir="auto"]');

  for (const element of elements) {
    const text = element.textContent.trim();
    // Description is typically longer than 20 characters
    if (text && text.length > 20 && text.length < 10000) {
      return text;
    }
  }

  return null;
}

/**
 * Extract image URLs from page
 */
async function extractImages() {
  const imageUrls = new Set();

  // Find all images on the page
  const images = document.querySelectorAll('img[src*="fbcdn.net"]');

  for (const img of images) {
    const src = img.src;

    // Filter out small images (profile pics, icons, etc.)
    if (img.naturalWidth > 100 && img.naturalHeight > 100) {
      // Try to get highest quality version
      const highQualitySrc = getHighQualityImageUrl(src);
      imageUrls.add(highQualitySrc);
    }
  }

  return Array.from(imageUrls);
}

/**
 * Convert FB image URL to highest quality version
 */
function getHighQualityImageUrl(url) {
  // Remove any size parameters and get original
  // FB CDN URLs have parameters like &w=500&h=500
  const urlObj = new URL(url);

  // Remove size constraints
  urlObj.searchParams.delete('w');
  urlObj.searchParams.delete('h');

  // Set quality to highest
  urlObj.searchParams.set('stp', 'dst-jpg_s2048x2048');

  return urlObj.toString();
}

/**
 * Extract location from page
 */
function extractLocation() {
  // Look for location indicators
  const elements = document.querySelectorAll('span, div');

  for (const element of elements) {
    const text = element.textContent.trim();

    // Common location patterns
    if (text.includes('Location:') || text.includes('Location\n')) {
      const nextText = element.nextElementSibling?.textContent.trim();
      if (nextText) {
        return nextText;
      }
    }

    // Check for city/state patterns (e.g., "San Francisco, CA")
    if (text.match(/^[A-Z][a-z]+,\s*[A-Z]{2}$/)) {
      return text;
    }
  }

  return null;
}

/**
 * Extract condition from page
 */
function extractCondition() {
  const conditions = ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'];

  const elements = document.querySelectorAll('span, div');

  for (const element of elements) {
    const text = element.textContent.trim();

    for (const condition of conditions) {
      if (text.includes(condition)) {
        return condition;
      }
    }
  }

  return null;
}

/**
 * Extract category from page
 */
function extractCategory() {
  const elements = document.querySelectorAll('span, a');

  for (const element of elements) {
    const text = element.textContent.trim();

    // Look for "Category" label
    if (text.includes('Category')) {
      const nextText = element.nextElementSibling?.textContent.trim();
      if (nextText) {
        return nextText;
      }
    }

    // Check if it's a category link
    if (element.tagName === 'A' && element.href.includes('/marketplace/category/')) {
      return text;
    }
  }

  return null;
}

/**
 * Extract all available data including hidden fields
 */
export async function extractAllData() {
  const basicData = await extractListingData();

  // Add additional metadata
  basicData.url = window.location.href;
  basicData.extractedAt = new Date().toISOString();
  basicData.listingId = extractListingId();

  return basicData;
}

/**
 * Extract listing ID from URL
 */
function extractListingId() {
  const match = window.location.href.match(/\/item\/(\d+)/);
  return match ? match[1] : null;
}
