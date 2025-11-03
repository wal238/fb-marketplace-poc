/**
 * Facebook GraphQL API Utilities
 *
 * Handles direct GraphQL mutations for Facebook Marketplace operations:
 * - Fetch listing metadata (including photo IDs)
 * - Create new listings via GraphQL mutation
 * - Delete existing listings
 *
 * This approach is faster than UI automation because:
 * - Photo IDs can be reused (no download/upload needed)
 * - Direct API calls bypass form filling
 * - More reliable than DOM manipulation
 */

/**
 * Extract Facebook auth tokens and identifiers from page
 * These are needed for GraphQL requests
 */
export function extractFacebookTokens() {
  console.log('[GraphQL] Extracting Facebook tokens...');

  const tokens = {
    dtsg: null,
    userId: null,
    sessionId: null,
    lsd: null
  };

  try {
    // Method 1: Extract from page __NEXT_DATA__ or similar globals
    // Facebook stores these in various global objects

    // Try to find DTsg token (required for POST requests)
    const dtsgInput = document.querySelector('input[name="fb_dtsg"]');
    if (dtsgInput) {
      tokens.dtsg = dtsgInput.value;
      console.log('[GraphQL] ✓ Found fb_dtsg token');
    }

    // Try to find LSD token (Locale String Dictionary)
    const lsdInput = document.querySelector('input[name="lsd"]');
    if (lsdInput) {
      tokens.lsd = lsdInput.value;
      console.log('[GraphQL] ✓ Found lsd token');
    }

    // Extract user ID from meta tags or page data
    const userIdMeta = document.querySelector('meta[property="al:android:url"]');
    if (userIdMeta) {
      const match = userIdMeta.content.match(/profile\/(\d+)/);
      if (match) {
        tokens.userId = match[1];
        console.log('[GraphQL] ✓ Found user ID:', tokens.userId);
      }
    }

    // Fallback: Try to extract from __SERVERDATA__ or window globals
    if (window.require && typeof window.require === 'function') {
      try {
        const DTSGInitialData = window.require('DTSGInitialData');
        if (DTSGInitialData && DTSGInitialData.token) {
          tokens.dtsg = DTSGInitialData.token;
          console.log('[GraphQL] ✓ Found DTSGInitialData token');
        }
      } catch (e) {
        // require() might not work in content script context
      }
    }

    console.log('[GraphQL] Extracted tokens:', {
      hasDtsg: !!tokens.dtsg,
      hasUserId: !!tokens.userId,
      hasLsd: !!tokens.lsd
    });

    return tokens;

  } catch (error) {
    console.error('[GraphQL] Error extracting tokens:', error);
    return tokens;
  }
}

/**
 * Fetch listing metadata from Facebook GraphQL API
 * This includes photo IDs, category, condition, and all other data
 *
 * @param {string} listingId - The marketplace listing ID
 * @returns {Promise<Object>} Listing metadata including photo_ids
 */
export async function fetchListingMetadata(listingId) {
  console.log('[GraphQL] Fetching metadata for listing:', listingId);

  const tokens = extractFacebookTokens();

  if (!tokens.dtsg) {
    throw new Error('Could not extract fb_dtsg token - required for GraphQL requests');
  }

  try {
    // Facebook's GraphQL endpoint
    const graphqlUrl = 'https://www.facebook.com/api/graphql/';

    // This is a simplified version - you'll need to find the actual doc_id
    // by inspecting network requests when viewing a listing
    const payload = {
      fb_dtsg: tokens.dtsg,
      variables: JSON.stringify({
        id: listingId,
        scale: 1
      }),
      doc_id: 'MARKETPLACE_PRODUCT_DETAILS_DOC_ID' // Need to find actual ID
    };

    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-FB-Friendly-Name': 'MarketplaceProductDetailsQuery'
      },
      body: new URLSearchParams(payload)
    });

    if (!response.ok) {
      throw new Error(`GraphQL request failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('[GraphQL] ✓ Fetched listing metadata:', data);

    // Extract relevant data
    const listing = extractListingFromGraphQL(data);

    return listing;

  } catch (error) {
    console.error('[GraphQL] Error fetching listing metadata:', error);
    throw error;
  }
}

/**
 * Extract listing data from GraphQL response
 */
function extractListingFromGraphQL(graphqlResponse) {
  console.log('[GraphQL] Extracting listing from response...');

  try {
    // The structure varies, but typically:
    // data.marketplace_product_details_page.listing
    const listing = {
      id: null,
      title: null,
      description: null,
      price: null,
      category: null,
      condition: null,
      location: null,
      photo_ids: [],
      delivery_option: null
    };

    // Navigate the GraphQL response structure
    // This is a placeholder - actual structure needs to be determined by inspecting network
    const productData = graphqlResponse?.data?.marketplace_product_details_page;

    if (productData) {
      listing.id = productData.id;
      listing.title = productData.marketplace_listing_title;
      listing.description = productData.redacted_description?.text;
      listing.price = productData.listing_price?.amount;

      // Extract photo IDs - this is the key part!
      if (productData.primary_listing_photo) {
        listing.photo_ids.push(productData.primary_listing_photo.id);
      }

      if (productData.listing_photos) {
        productData.listing_photos.forEach(photo => {
          if (photo.id && !listing.photo_ids.includes(photo.id)) {
            listing.photo_ids.push(photo.id);
          }
        });
      }

      console.log('[GraphQL] ✓ Extracted photo IDs:', listing.photo_ids);
    }

    return listing;

  } catch (error) {
    console.error('[GraphQL] Error extracting listing data:', error);
    return null;
  }
}

/**
 * Create a new marketplace listing via GraphQL mutation
 * This bypasses the UI entirely
 *
 * @param {Object} listingData - The listing data
 * @param {Array<string>} photoIds - Photo IDs to reuse (from original listing)
 * @returns {Promise<Object>} Created listing response
 */
export async function createListingMutation(listingData, photoIds = []) {
  console.log('[GraphQL] Creating listing via mutation...');
  console.log('[GraphQL] Data:', listingData);
  console.log('[GraphQL] Photo IDs:', photoIds);

  const tokens = extractFacebookTokens();

  if (!tokens.dtsg) {
    throw new Error('Could not extract fb_dtsg token');
  }

  try {
    const graphqlUrl = 'https://www.facebook.com/api/graphql/';

    // Build the mutation variables
    const variables = {
      input: {
        category_id: listingData.categoryId || null,
        listing_title: listingData.title,
        listing_price: {
          amount: listingData.price,
          currency: 'USD'
        },
        description: listingData.description,
        location: {
          latitude: listingData.latitude || null,
          longitude: listingData.longitude || null,
          city_id: listingData.cityId || null,
          zip_code: listingData.location
        },
        condition: listingData.condition,
        photo_ids: photoIds, // Reuse existing photo IDs!
        delivery_types: listingData.deliveryTypes || ['LOCAL_PICKUP'],
        actor_id: tokens.userId,
        client_mutation_id: generateMutationId()
      }
    };

    const payload = {
      fb_dtsg: tokens.dtsg,
      variables: JSON.stringify(variables),
      doc_id: 'MARKETPLACE_CREATE_LISTING_DOC_ID' // Need to find actual doc_id
    };

    console.log('[GraphQL] Sending mutation with payload:', payload);

    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-FB-Friendly-Name': 'MarketplaceCreateListingMutation'
      },
      body: new URLSearchParams(payload)
    });

    if (!response.ok) {
      throw new Error(`GraphQL mutation failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('[GraphQL] ✓ Listing created:', data);

    return data;

  } catch (error) {
    console.error('[GraphQL] Error creating listing:', error);
    throw error;
  }
}

/**
 * Delete a marketplace listing via GraphQL mutation
 *
 * @param {string} listingId - The listing ID to delete
 * @returns {Promise<Object>} Deletion response
 */
export async function deleteListingMutation(listingId) {
  console.log('[GraphQL] Deleting listing:', listingId);

  const tokens = extractFacebookTokens();

  if (!tokens.dtsg) {
    throw new Error('Could not extract fb_dtsg token');
  }

  try {
    const graphqlUrl = 'https://www.facebook.com/api/graphql/';

    const variables = {
      input: {
        listing_id: listingId,
        actor_id: tokens.userId,
        client_mutation_id: generateMutationId()
      }
    };

    const payload = {
      fb_dtsg: tokens.dtsg,
      variables: JSON.stringify(variables),
      doc_id: 'MARKETPLACE_DELETE_LISTING_DOC_ID' // Need actual doc_id
    };

    const response = await fetch(graphqlUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'X-FB-Friendly-Name': 'MarketplaceDeleteListingMutation'
      },
      body: new URLSearchParams(payload)
    });

    if (!response.ok) {
      throw new Error(`GraphQL deletion failed: ${response.status}`);
    }

    const data = await response.json();
    console.log('[GraphQL] ✓ Listing deleted:', data);

    return data;

  } catch (error) {
    console.error('[GraphQL] Error deleting listing:', error);
    throw error;
  }
}

/**
 * Generate a unique client mutation ID
 */
function generateMutationId() {
  return Math.random().toString(36).substring(2, 15) +
         Math.random().toString(36).substring(2, 15);
}

/**
 * Find GraphQL doc_id by intercepting network requests
 * This is a helper to discover the actual doc_ids Facebook uses
 */
export function interceptGraphQLDocIds() {
  console.log('[GraphQL] Setting up doc_id interceptor...');

  // Store original fetch
  const originalFetch = window.fetch;

  // Override fetch to intercept GraphQL requests
  window.fetch = function(...args) {
    const [url, options] = args;

    // Check if this is a GraphQL request
    if (url.includes('/api/graphql/')) {
      console.log('[GraphQL] Intercepted GraphQL request:', {
        url,
        body: options?.body
      });

      // Try to extract doc_id from body
      if (options?.body) {
        const bodyStr = options.body.toString();
        const docIdMatch = bodyStr.match(/doc_id=(\d+)/);
        if (docIdMatch) {
          console.log('[GraphQL] Found doc_id:', docIdMatch[1]);
        }
      }
    }

    // Call original fetch
    return originalFetch.apply(this, args);
  };

  console.log('[GraphQL] ✓ Interceptor active - watch console for doc_ids');
}

/**
 * Extract photo IDs from edit page GraphQL data
 * The edit page loads all listing data including photo IDs
 */
export function extractPhotoIdsFromEditPage() {
  console.log('[GraphQL] Extracting photo IDs from edit page...');

  try {
    // Method 1: Find in page's __RELAY_STORE__ or similar
    const scripts = document.querySelectorAll('script[type="application/json"]');

    for (const script of scripts) {
      try {
        const data = JSON.parse(script.textContent);

        // Search for photo IDs in the data structure
        const photoIds = findPhotoIdsInObject(data);

        if (photoIds.length > 0) {
          console.log('[GraphQL] ✓ Found photo IDs in page data:', photoIds);
          return photoIds;
        }
      } catch (e) {
        // Skip invalid JSON
      }
    }

    // Method 2: Extract from image elements with data attributes
    const images = document.querySelectorAll('img[data-photo-id], img[id^="photo_"]');
    const photoIds = Array.from(images)
      .map(img => img.dataset.photoId || img.id.replace('photo_', ''))
      .filter(Boolean);

    if (photoIds.length > 0) {
      console.log('[GraphQL] ✓ Found photo IDs from img elements:', photoIds);
      return photoIds;
    }

    console.warn('[GraphQL] Could not find photo IDs on edit page');
    return [];

  } catch (error) {
    console.error('[GraphQL] Error extracting photo IDs:', error);
    return [];
  }
}

/**
 * Recursively search object for photo IDs
 */
function findPhotoIdsInObject(obj, depth = 0) {
  if (depth > 10) return []; // Prevent infinite recursion

  const photoIds = [];

  if (obj && typeof obj === 'object') {
    // Look for keys that might contain photo IDs
    const photoKeys = ['photo_id', 'photoId', 'id', 'photo_ids', 'photoIds'];

    for (const key of Object.keys(obj)) {
      const value = obj[key];

      // Check if this looks like a photo ID
      if (photoKeys.includes(key) && typeof value === 'string' && /^\d+$/.test(value)) {
        photoIds.push(value);
      } else if (Array.isArray(value)) {
        value.forEach(item => {
          photoIds.push(...findPhotoIdsInObject(item, depth + 1));
        });
      } else if (typeof value === 'object' && value !== null) {
        photoIds.push(...findPhotoIdsInObject(value, depth + 1));
      }
    }
  }

  return [...new Set(photoIds)]; // Remove duplicates
}

/**
 * Complete GraphQL-based repost workflow
 * This is the advanced approach that reuses photo IDs
 */
export async function repostViaGraphQL(listingId, options = {}) {
  console.log('[GraphQL] Starting GraphQL-based repost for listing:', listingId);

  try {
    // Step 1: Fetch original listing metadata
    console.log('[GraphQL] Step 1: Fetching original listing metadata...');
    const originalListing = await fetchListingMetadata(listingId);

    if (!originalListing) {
      throw new Error('Could not fetch original listing metadata');
    }

    console.log('[GraphQL] ✓ Original listing data:', originalListing);

    // Step 2: Create new listing with same data and photo IDs
    console.log('[GraphQL] Step 2: Creating new listing...');
    const newListing = await createListingMutation(originalListing, originalListing.photo_ids);

    console.log('[GraphQL] ✓ New listing created:', newListing);

    // Step 3: Optionally delete old listing
    if (options.deleteOriginal) {
      console.log('[GraphQL] Step 3: Deleting original listing...');
      await deleteListingMutation(listingId);
      console.log('[GraphQL] ✓ Original listing deleted');
    }

    return {
      success: true,
      originalListingId: listingId,
      newListingId: newListing.id,
      photoIdsReused: originalListing.photo_ids.length
    };

  } catch (error) {
    console.error('[GraphQL] Repost via GraphQL failed:', error);
    throw error;
  }
}
