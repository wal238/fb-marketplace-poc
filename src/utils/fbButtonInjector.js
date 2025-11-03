/**
 * Facebook Marketplace Button Injector
 *
 * Injects "Repost" buttons into listing cards on the "Your Listings" page
 * URL: https://www.facebook.com/marketplace/you/selling
 */

import { extractAllData } from './fbExtractor.js';
import { fillMarketplaceForm } from './fbFormFiller.js';
import {
  extractPhotoIdsFromEditPage,
  createListingMutation,
  extractFacebookTokens
} from './fbGraphQL.js';

/**
 * Check if we're on the "Your Listings" page
 */
export function isYourListingsPage() {
  return window.location.href.includes('/marketplace/you/selling');
}

/**
 * Inject repost buttons into all visible listing cards
 */
export function injectRepostButtons() {
  console.log('[Button Injector] Injecting repost buttons...');

  // Find all listing cards - try multiple selectors
  let listingCards = document.querySelectorAll('div[aria-label][role="button"]');

  // If none found, try alternative selector
  if (listingCards.length === 0) {
    console.log('[Button Injector] No cards found with div[aria-label][role="button"], trying alternatives...');
    listingCards = document.querySelectorAll('a[aria-label][role="link"]');
  }

  console.log(`[Button Injector] Found ${listingCards.length} listing cards`);

  let injectedCount = 0;
  let skippedCount = 0;

  listingCards.forEach(card => {
    const ariaLabel = card.getAttribute('aria-label');

    // Skip if no aria-label
    if (!ariaLabel) {
      return;
    }

    // Find the action buttons container
    // Look for the parent div that contains "Mark as sold", "Boost listing", etc.
    const actionsContainer = findActionsContainer(card);

    if (!actionsContainer) {
      return;
    }

    // Check if button already exists in this container
    if (actionsContainer.querySelector('[data-fb-marketplace-repost="true"]')) {
      skippedCount++;
      return; // Already injected, skip
    }

    // Mark the actions container to prevent duplicate injection
    if (actionsContainer.dataset.repostInjected === 'true') {
      skippedCount++;
      return;
    }

    injectRepostButton(actionsContainer, card, ariaLabel);
    actionsContainer.dataset.repostInjected = 'true';
    injectedCount++;
  });

  console.log(`[Button Injector] Injected ${injectedCount} repost buttons, skipped ${skippedCount} (already injected)`);
}

/**
 * Find the actions container within a listing card
 */
function findActionsContainer(card) {
  // Strategy 1: Look for parent with common classes
  let parent = card.closest('.x9f619.x1ja2u2z');

  if (!parent) {
    // Strategy 2: Look for any parent that contains action buttons
    parent = card.closest('div');
    let searchDepth = 0;
    while (parent && searchDepth < 10) {
      const hasActions = parent.querySelector('[aria-label*="Mark as sold"]') ||
                        parent.querySelector('[aria-label*="Boost listing"]');
      if (hasActions) {
        break;
      }
      parent = parent.parentElement;
      searchDepth++;
    }
  }

  if (!parent) {
    console.log('[Button Injector] No parent found for card:', card);
    return null;
  }

  // Find the div that contains action buttons
  // Try multiple selectors
  let actionsDiv = parent.querySelector('.x78zum5.x1a02dak.x18a7wqs.xkwlqfy');

  if (!actionsDiv) {
    actionsDiv = parent.querySelector('.x78zum5.x1a02dak');
  }

  if (!actionsDiv) {
    // Last resort: find the container with "Mark as sold" button
    const markAsSold = parent.querySelector('[aria-label*="Mark as sold"]');
    if (markAsSold) {
      actionsDiv = markAsSold.closest('div[class*="x78zum5"]')?.parentElement;
    }
  }

  if (!actionsDiv) {
    console.log('[Button Injector] No actions container found for card:', card);
  }

  return actionsDiv;
}

/**
 * Inject a repost button into the actions container
 */
function injectRepostButton(actionsContainer, listingCard, listingTitle) {
  console.log('[Button Injector] Injecting button for:', listingTitle);

  // Create repost button matching Facebook's style
  const repostButton = createRepostButton(listingTitle);

  // Find the first action button to insert before
  const firstAction = actionsContainer.querySelector('.x78zum5.xdt5ytf.x1iyjqo2');

  if (firstAction) {
    // Insert our button before the first action
    firstAction.parentNode.insertBefore(repostButton, firstAction);
  } else {
    // Fallback: append to container
    actionsContainer.insertBefore(repostButton, actionsContainer.firstChild);
  }

  // Add click handler
  repostButton.addEventListener('click', async (e) => {
    e.preventDefault();
    e.stopPropagation();
    await handleRepostClick(actionsContainer, listingCard, listingTitle);
  });
}

/**
 * Create repost button element matching Facebook's style
 */
function createRepostButton(listingTitle) {
  const buttonWrapper = document.createElement('div');
  buttonWrapper.className = 'x78zum5 xdt5ytf x1iyjqo2 x1xegmmw x1y1aw1k';

  const button = document.createElement('div');
  button.setAttribute('aria-label', `Repost ${listingTitle}`);
  button.setAttribute('role', 'button');
  button.setAttribute('tabindex', '0');
  button.className = 'x1i10hfl xjbqb8w x1ejq31n x18oe1m7 x1sy0etr xstzfhl x972fbf x10w94by x1qhh985 x14e42zd x1ypdohk x3ct3a4 xdj266r x14z9mp xat24cr x1lziwak xexx8yu xyri2b x18d9i69 x1c1uobl x16tdsg8 x1hl2dhg xggy1nq x1fmog5m xu25z0z x140muxe xo1y3bh x87ps6o x1lku1pv x1a2a7pz x9f619 x3nfvp2 xdt5ytf xl56j7k x1n2onr6 xh8yej3';

  // Add hover effect
  button.style.cursor = 'pointer';

  button.innerHTML = `
    <div role="none" class="x1ja2u2z x78zum5 x2lah0s x1n2onr6 xl56j7k x6s0dn4 xozqiw3 x1q0g3np x14ldlfn x1b1wa69 xws8118 x5fzff1 x972fbf x10w94by x1qhh985 x14e42zd x9f619 xpdmqnj x1g0dm76 x1hr4nm9 x1r1pt67">
      <div class="html-div xdj266r xat24cr xexx8yu xyri2b x18d9i69 x1c1uobl x6s0dn4 x78zum5 xl56j7k x14ayic xwyz465 x1e0frkt">
        <div role="none" class="x9f619 x1n2onr6 x1ja2u2z x193iq5w xeuugli x6s0dn4 x78zum5 x2lah0s xsqbvy7 xb9jzoj">
          <i data-visualcompletion="css-img" class="x1b0d499 xi3auck" aria-hidden="true" style="background-image: url('https://static.xx.fbcdn.net/rsrc.php/v4/yn/r/qo618soRyb6.png'); background-position: 0px -216px; background-size: 73px 479px; width: 16px; height: 16px; background-repeat: no-repeat; display: inline-block;"></i>
        </div>
        <div role="none" class="x9f619 x1n2onr6 x1ja2u2z x193iq5w xeuugli x6s0dn4 x78zum5 x2lah0s xsqbvy7 xb9jzoj">
          <span class="x193iq5w xeuugli x13faqbe x1vvkbs xlh3980 xvmahel x1n0sxbx x1lliihq x1s928wv xhkezso x1gmr53x x1cpjm7i x1fgarty x1943h6x x4zkp8e x3x7a5m x6prxxf xvq8zen x1s688f x1mvi0mv" dir="auto">
            <span class="x1lliihq x6ikm8r x10wlt62 x1n2onr6 xlyipyv xuxw1ft">Repost</span>
          </span>
        </div>
      </div>
      <div class="x1ey2m1c xtijo5x x1o0tod xg01cxk x47corl x10l6tqk x13vifvy x1ebt8du x19991ni x1dhq9h x1fmog5m xu25z0z x140muxe xo1y3bh" role="none" data-visualcompletion="ignore"></div>
    </div>
  `;

  buttonWrapper.appendChild(button);

  // Add custom styling for easier identification
  buttonWrapper.dataset.fbMarketplaceRepost = 'true';

  return buttonWrapper;
}

/**
 * Handle repost button click
 * Strategy: Find and click the three-dots menu, then click "Edit Listing"
 * This navigates to /marketplace/edit/?listing_id=XXX where we can extract all data
 */
async function handleRepostClick(actionsContainer, listingCard, listingTitle) {
  console.log('[Button Injector] Repost clicked for:', listingTitle);

  try {
    // Show loading state
    showNotification('Opening edit page...', 'info');

    // Step 1: Find the three-dots menu button
    const threeDotsButton = findThreeDotsMenu(actionsContainer);

    if (!threeDotsButton) {
      throw new Error('Could not find three-dots menu button');
    }

    console.log('[Button Injector] ✓ Found three-dots menu button');

    // Step 2: Click to open the dropdown
    threeDotsButton.click();
    console.log('[Button Injector] ✓ Clicked three-dots menu');

    // Step 3: Wait for dropdown to appear and find "Edit Listing" option
    await waitForDropdown();

    const editButton = findEditListingButton();

    if (!editButton) {
      throw new Error('Could not find "Edit Listing" button in dropdown');
    }

    console.log('[Button Injector] ✓ Found "Edit Listing" button');

    // Step 4: Mark that we're initiating a repost
    chrome.storage.local.set({
      initiatingRepost: true,
      repostListingTitle: listingTitle
    });

    // Step 5: Click "Edit Listing" - this will navigate to the edit page
    editButton.click();
    console.log('[Button Injector] ✓ Clicked "Edit Listing" - navigating to edit page...');

    // The page will navigate to /marketplace/edit/?listing_id=XXX
    // Our content script will detect this and extract the data

  } catch (error) {
    console.error('[Button Injector] Error handling repost:', error);
    showNotification('Error: ' + error.message, 'error');
  }
}

/**
 * Find the three-dots menu button in the actions container
 * Common patterns:
 * - aria-label="More" or "More options"
 * - role="button"
 * - Usually has an icon with three dots
 */
function findThreeDotsMenu(actionsContainer) {
  console.log('[Button Injector] Searching for three-dots menu...');

  // Strategy 1: Find by aria-label
  const candidates = [
    actionsContainer.querySelector('[aria-label="More"]'),
    actionsContainer.querySelector('[aria-label="More options"]'),
    actionsContainer.querySelector('[aria-label*="More"]'),
    // Search in parent containers
    actionsContainer.closest('div')?.querySelector('[aria-label="More"]'),
    actionsContainer.closest('div')?.querySelector('[aria-label*="More"]')
  ];

  for (const candidate of candidates) {
    if (candidate) {
      console.log('[Button Injector] Found three-dots menu via aria-label');
      return candidate;
    }
  }

  // Strategy 2: Find by looking for the three-dots icon pattern
  // Facebook often uses specific SVG or i elements for the three dots
  const allButtons = actionsContainer.querySelectorAll('[role="button"]');
  for (const button of allButtons) {
    const ariaLabel = button.getAttribute('aria-label') || '';
    // Look for buttons with "More", "Menu", "Options" in aria-label
    if (ariaLabel.toLowerCase().includes('more') ||
        ariaLabel.toLowerCase().includes('menu') ||
        ariaLabel.toLowerCase().includes('options')) {
      console.log('[Button Injector] Found three-dots menu via button role');
      return button;
    }
  }

  // Strategy 3: Search in wider parent scope
  let parent = actionsContainer;
  for (let i = 0; i < 5; i++) {
    if (!parent.parentElement) break;
    parent = parent.parentElement;

    const moreButton = parent.querySelector('[aria-label="More"]') ||
                      parent.querySelector('[aria-label*="More"]');
    if (moreButton) {
      console.log('[Button Injector] Found three-dots menu in parent scope');
      return moreButton;
    }
  }

  console.error('[Button Injector] Could not find three-dots menu');
  return null;
}

/**
 * Wait for the dropdown menu to appear after clicking three-dots
 */
async function waitForDropdown() {
  console.log('[Button Injector] Waiting for dropdown menu...');

  // Wait up to 2 seconds for dropdown to appear
  for (let i = 0; i < 20; i++) {
    // Look for common dropdown patterns
    const dropdown = document.querySelector('[role="menu"]') ||
                    document.querySelector('[role="dialog"]') ||
                    document.querySelector('div[style*="position"][style*="absolute"]');

    if (dropdown) {
      console.log('[Button Injector] ✓ Dropdown appeared');
      await new Promise(resolve => setTimeout(resolve, 300)); // Give it time to fully render
      return;
    }

    await new Promise(resolve => setTimeout(resolve, 100));
  }

  console.warn('[Button Injector] Dropdown did not appear (continuing anyway)');
}

/**
 * Find the "Edit Listing" button in the dropdown menu
 */
function findEditListingButton() {
  console.log('[Button Injector] Searching for "Edit Listing" button...');

  // Strategy 1: Find by aria-label
  const candidates = [
    document.querySelector('[aria-label="Edit listing"]'),
    document.querySelector('[aria-label="Edit Listing"]'),
    document.querySelector('[aria-label*="Edit"]'),
  ];

  for (const candidate of candidates) {
    if (candidate) {
      console.log('[Button Injector] Found "Edit Listing" via aria-label');
      return candidate;
    }
  }

  // Strategy 2: Find by text content in menu items
  const menuItems = document.querySelectorAll('[role="menuitem"], [role="link"]');
  for (const item of menuItems) {
    const text = item.textContent || '';
    if (text.toLowerCase().includes('edit')) {
      console.log('[Button Injector] Found "Edit Listing" via text content');
      return item;
    }
  }

  // Strategy 3: Search all clickable elements in recently appeared dropdown
  const allClickable = document.querySelectorAll('[role="menu"] a, [role="menu"] [role="button"], [role="dialog"] a');
  for (const element of allClickable) {
    const text = element.textContent || '';
    const ariaLabel = element.getAttribute('aria-label') || '';
    if (text.toLowerCase().includes('edit') || ariaLabel.toLowerCase().includes('edit')) {
      console.log('[Button Injector] Found "Edit Listing" via dropdown search');
      return element;
    }
  }

  console.error('[Button Injector] Could not find "Edit Listing" button');
  return null;
}

/**
 * Get the listing URL by extracting listing ID and constructing URL
 * This is how the working extension does it - more reliable than DOM searching!
 */
function getListingUrl(actionsContainer, card, listingTitle) {
  console.log('[Button Injector] Looking for listing ID. Title:', listingTitle);

  // Strategy 1: Extract listing ID from any link in the listing container
  // Walk up from actions to find the listing root, then extract ID from any link
  let listingRoot = actionsContainer;
  for (let i = 0; i < 20; i++) {
    if (!listingRoot.parentElement) break;
    listingRoot = listingRoot.parentElement;

    // Look for any link with listing ID pattern
    const links = listingRoot.querySelectorAll('a[href*="/marketplace/"]');
    for (const link of links) {
      const listingId = extractListingIdFromUrl(link.href);
      if (listingId) {
        console.log('[Button Injector] ✓ Found listing ID at tree level', i, ':', listingId);
        const constructedUrl = `https://www.facebook.com/marketplace/item/${listingId}/`;
        console.log('[Button Injector] ✓ Constructed URL:', constructedUrl);
        return constructedUrl;
      }
    }
  }

  // Strategy 2: Search by aria-label to find the listing's image/title link
  if (listingTitle) {
    // Try to find image or title with aria-label matching listing title
    const linkWithLabel = document.querySelector(`a[aria-label="${listingTitle}"]`);
    if (linkWithLabel && linkWithLabel.href) {
      const listingId = extractListingIdFromUrl(linkWithLabel.href);
      if (listingId) {
        console.log('[Button Injector] ✓ Found listing ID by aria-label:', listingId);
        const constructedUrl = `https://www.facebook.com/marketplace/item/${listingId}/`;
        console.log('[Button Injector] ✓ Constructed URL:', constructedUrl);
        return constructedUrl;
      }
    }
  }

  // Strategy 3: Search for "Boost listing" button which has listing_id in its href
  // Pattern: /ad_center/create/listingad/?...&target_id=LISTING_ID
  const boostButton = actionsContainer.querySelector('a[href*="ad_center"][href*="target_id="]');
  if (boostButton) {
    const match = boostButton.href.match(/target_id=(\d+)/);
    if (match) {
      const listingId = match[1];
      console.log('[Button Injector] ✓ Found listing ID from Boost button:', listingId);
      const constructedUrl = `https://www.facebook.com/marketplace/item/${listingId}/`;
      console.log('[Button Injector] ✓ Constructed URL:', constructedUrl);
      return constructedUrl;
    }
  }

  // Strategy 4: Look for edit link pattern
  // Pattern: /marketplace/edit/?listing_id=LISTING_ID
  const allLinks = Array.from(listingRoot?.querySelectorAll('a') || []);
  for (const link of allLinks) {
    if (link.href.includes('marketplace/edit') && link.href.includes('listing_id=')) {
      const match = link.href.match(/listing_id=(\d+)/);
      if (match) {
        const listingId = match[1];
        console.log('[Button Injector] ✓ Found listing ID from edit link:', listingId);
        const constructedUrl = `https://www.facebook.com/marketplace/item/${listingId}/`;
        console.log('[Button Injector] ✓ Constructed URL:', constructedUrl);
        return constructedUrl;
      }
    }
  }

  // Strategy 5: Extract from any data attribute that might contain the ID
  const allElements = listingRoot?.querySelectorAll('[data-id], [data-listing-id], [data-target-id]') || [];
  for (const element of allElements) {
    const id = element.dataset.id || element.dataset.listingId || element.dataset.targetId;
    if (id && /^\d+$/.test(id)) {
      console.log('[Button Injector] ✓ Found listing ID from data attribute:', id);
      const constructedUrl = `https://www.facebook.com/marketplace/item/${id}/`;
      console.log('[Button Injector] ✓ Constructed URL:', constructedUrl);
      return constructedUrl;
    }
  }

  console.error('[Button Injector] ✗ Could not extract listing ID after trying all strategies');
  console.error('[Button Injector] Listing title:', listingTitle);
  console.error('[Button Injector] Actions container:', actionsContainer);

  return null;
}

/**
 * Extract listing ID from a Facebook URL
 * Handles patterns like:
 * - /marketplace/item/123456/
 * - /marketplace/item/123456
 * - /marketplace/edit/?listing_id=123456
 */
function extractListingIdFromUrl(url) {
  if (!url) return null;

  // Pattern 1: /marketplace/item/123456
  const itemMatch = url.match(/\/marketplace\/item\/(\d+)/);
  if (itemMatch) {
    return itemMatch[1];
  }

  // Pattern 2: listing_id=123456
  const listingIdMatch = url.match(/listing_id=(\d+)/);
  if (listingIdMatch) {
    return listingIdMatch[1];
  }

  // Pattern 3: target_id=123456 (from boost button)
  const targetIdMatch = url.match(/target_id=(\d+)/);
  if (targetIdMatch) {
    return targetIdMatch[1];
  }

  return null;
}

/**
 * Show a notification to the user
 */
function showNotification(message, type = 'info') {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'fb-marketplace-poc-notification';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'error' ? '#e74c3c' : type === 'success' ? '#27ae60' : '#3498db'};
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.2);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 14px;
    font-weight: 500;
    max-width: 350px;
    animation: slideIn 0.3s ease-out;
  `;

  notification.textContent = message;

  // Add to page
  document.body.appendChild(notification);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

/**
 * Initialize button injection with observer for dynamic content
 */
export function initializeButtonInjection() {
  if (!isYourListingsPage()) {
    console.log('[Button Injector] Not on "Your Listings" page, skipping injection');
    return;
  }

  console.log('[Button Injector] Initializing on "Your Listings" page');

  // Initial injection
  injectRepostButtons();

  // Set up MutationObserver to inject buttons as new listings load
  const observer = new MutationObserver((mutations) => {
    // Debounce: only inject once every 2 seconds to prevent spam
    clearTimeout(window.fbRepostInjectionTimeout);
    window.fbRepostInjectionTimeout = setTimeout(() => {
      injectRepostButtons();
    }, 2000);
  });

  // Observe the main content area for changes
  const mainContent = document.querySelector('[role="main"]') || document.body;

  observer.observe(mainContent, {
    childList: true,
    subtree: true
  });

  console.log('[Button Injector] MutationObserver set up');

  // Also inject on scroll (for infinite scroll)
  let lastScrollTime = 0;
  window.addEventListener('scroll', () => {
    const now = Date.now();
    if (now - lastScrollTime > 1000) { // Throttle to once per second
      lastScrollTime = now;
      injectRepostButtons();
    }
  });
}

/**
 * Check if we're on the edit listing page
 */
export function isEditListingPage() {
  return window.location.href.includes('/marketplace/edit/') &&
         window.location.search.includes('listing_id=');
}

/**
 * Handle extraction from edit page
 * Called when we land on /marketplace/edit/?listing_id=XXX
 * This is where all the listing data is pre-filled in the form
 */
export async function handleExtractFromEditPage() {
  // Check if we're on edit page AND this is from a repost flow
  if (!isEditListingPage()) {
    return;
  }

  const { initiatingRepost, repostListingTitle } = await chrome.storage.local.get([
    'initiatingRepost',
    'repostListingTitle'
  ]);

  if (!initiatingRepost) {
    return; // Not from our repost button
  }

  console.log('[Button Injector] Landed on edit page for repost:', repostListingTitle);

  try {
    showNotification('Extracting listing data from edit form...', 'info');

    // Wait for form to fully load
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Extract listing ID from URL
    const listingId = new URLSearchParams(window.location.search).get('listing_id');
    console.log('[Button Injector] Listing ID:', listingId);

    // Extract all data from the pre-filled form fields
    const listingData = await extractDataFromEditForm();

    if (!listingData) {
      throw new Error('Could not extract data from edit form');
    }

    console.log('[Button Injector] ✓ Extracted data:', listingData);

    // Store the extracted data
    await chrome.storage.local.set({
      repostData: listingData,
      repostInProgress: true
    });

    // Clear the initiating flag
    await chrome.storage.local.remove('initiatingRepost');

    showNotification('Data extracted! Navigating to create listing...', 'success');

    // Wait a moment then navigate to create page
    await new Promise(resolve => setTimeout(resolve, 1500));

    // Navigate to create listing page
    window.location.href = 'https://www.facebook.com/marketplace/create/item';

  } catch (error) {
    console.error('[Button Injector] Error extracting from edit page:', error);
    showNotification('Error: ' + error.message, 'error');
    await chrome.storage.local.remove('initiatingRepost');
  }
}

/**
 * Extract data from the edit form (all fields are pre-filled)
 * Enhanced with GraphQL photo ID extraction
 */
async function extractDataFromEditForm() {
  console.log('[Button Injector] Extracting data from edit form...');

  const data = {};

  // Title
  const titleInput = document.querySelector('input[aria-label="Title"]');
  if (titleInput) {
    data.title = titleInput.value;
    console.log('[Button Injector] Title:', data.title);
  }

  // Price
  const priceInput = document.querySelector('input[type="text"][value^="$"]') ||
                    document.querySelector('input[aria-label*="Price"]');
  if (priceInput) {
    data.price = priceInput.value.replace('$', '').replace(',', '');
    console.log('[Button Injector] Price:', data.price);
  }

  // Description
  const descriptionInput = document.querySelector('textarea[aria-label="Description"]');
  if (descriptionInput) {
    data.description = descriptionInput.value;
    console.log('[Button Injector] Description length:', data.description?.length);
  }

  // Location/Zip code
  const locationInput = document.querySelector('input[aria-label="Zip code"]') ||
                       document.querySelector('input[aria-label*="Location"]');
  if (locationInput) {
    data.location = locationInput.value;
    console.log('[Button Injector] Location:', data.location);
  }

  // Condition - find the selected condition
  const conditionButton = document.querySelector('div[aria-label*="Condition"]');
  if (conditionButton) {
    // The selected condition is usually in the button text
    const conditionText = conditionButton.textContent || '';
    data.condition = conditionText.trim();
    console.log('[Button Injector] Condition:', data.condition);
  }

  // Category - extract from header or selected option
  const categoryHeader = document.querySelector('div[aria-label^="Header"]');
  if (categoryHeader) {
    const ariaLabel = categoryHeader.getAttribute('aria-label');
    data.category = ariaLabel?.replace('Header ', '');
    console.log('[Button Injector] Category:', data.category);
  }

  // Images - TWO METHODS:

  // Method 1: Try to extract photo IDs from GraphQL data (faster, no re-upload needed)
  console.log('[Button Injector] Attempting to extract photo IDs from GraphQL data...');
  const photoIds = extractPhotoIdsFromEditPage();

  if (photoIds && photoIds.length > 0) {
    data.photo_ids = photoIds;
    data.useGraphQLPhotoIds = true;
    console.log('[Button Injector] ✓ Found GraphQL photo IDs:', photoIds);
    console.log('[Button Injector] Will reuse photo IDs (no re-upload needed)');
  } else {
    // Method 2: Fallback - extract image URLs for re-upload
    console.log('[Button Injector] GraphQL photo IDs not found, falling back to image URLs');
    data.images = [];
    const imageElements = document.querySelectorAll('img[src*="fbcdn"]');
    for (const img of imageElements) {
      const src = img.src;
      // Only include actual listing images (not icons, etc.)
      if (src.includes('scontent') || src.includes('marketplace')) {
        data.images.push(src);
      }
    }
    data.useGraphQLPhotoIds = false;
    console.log('[Button Injector] Found', data.images.length, 'image URLs for re-upload');
  }

  return data;
}

/**
 * Handle repost flow from listing page
 * Called when user lands on listing with ?repost=true
 */
export async function handleRepostFromListing() {
  const urlParams = new URLSearchParams(window.location.search);

  if (!urlParams.has('repost')) {
    return; // Not a repost flow
  }

  console.log('[Button Injector] Handling repost flow from listing page');

  try {
    showNotification('Extracting listing data...', 'info');

    // Wait for page to load
    await new Promise(resolve => setTimeout(resolve, 2000));

    // Extract the listing data
    const listingData = await extractAllData();

    console.log('[Button Injector] Data extracted:', listingData);

    // Store in chrome storage
    chrome.storage.local.set({ repostData: listingData });

    showNotification('Data extracted! Navigating to create page...', 'success');

    // Wait a moment then navigate to create page
    await new Promise(resolve => setTimeout(resolve, 1500));

    window.location.href = 'https://www.facebook.com/marketplace/create?repost=true';

  } catch (error) {
    console.error('[Button Injector] Error in repost flow:', error);
    showNotification('Error extracting data: ' + error.message, 'error');
  }
}

/**
 * Attempt GraphQL-based repost (advanced, faster method)
 * Falls back to UI method if GraphQL fails
 */
async function attemptGraphQLRepost(repostData) {
  console.log('[Button Injector] Attempting GraphQL-based repost...');

  try {
    // Check if we have photo IDs
    if (!repostData.photo_ids || repostData.photo_ids.length === 0) {
      console.log('[Button Injector] No photo IDs available, skipping GraphQL approach');
      return false;
    }

    // Check if we can extract Facebook tokens
    const tokens = extractFacebookTokens();
    if (!tokens.dtsg) {
      console.log('[Button Injector] No fb_dtsg token found, skipping GraphQL approach');
      return false;
    }

    console.log('[Button Injector] ✓ Photo IDs and tokens available');
    console.log('[Button Injector] Attempting to create listing via GraphQL mutation...');

    // Attempt to create listing via GraphQL
    const result = await createListingMutation(repostData, repostData.photo_ids);

    if (result && !result.errors) {
      console.log('[Button Injector] ✓ GraphQL repost successful!');
      showNotification('Listing created successfully via GraphQL!', 'success');

      // Navigate to the new listing or back to your listings
      setTimeout(() => {
        window.location.href = 'https://www.facebook.com/marketplace/you/selling';
      }, 2000);

      return true;
    } else {
      console.warn('[Button Injector] GraphQL mutation returned errors:', result?.errors);
      return false;
    }

  } catch (error) {
    console.warn('[Button Injector] GraphQL repost failed:', error);
    console.log('[Button Injector] Will fall back to UI-based approach');
    return false;
  }
}

/**
 * Handle auto-fill on create page
 * Called when user lands on create page after extracting data from edit page
 * Enhanced with GraphQL support
 */
export async function handleAutoFillOnCreate() {
  // Check if we have repost data from the edit page extraction
  const { repostInProgress, repostData } = await chrome.storage.local.get([
    'repostInProgress',
    'repostData'
  ]);

  if (!repostInProgress || !repostData) {
    return; // Not in repost flow
  }

  console.log('[Button Injector] Handling auto-fill on create page with extracted data');

  try {
    // ENHANCEMENT: Try GraphQL approach first if we have photo IDs
    if (repostData.useGraphQLPhotoIds && repostData.photo_ids) {
      console.log('[Button Injector] Data has GraphQL photo IDs - attempting GraphQL repost first...');

      showNotification('Attempting fast repost via GraphQL...', 'info');

      const graphQLSuccess = await attemptGraphQLRepost(repostData);

      if (graphQLSuccess) {
        // GraphQL worked! Clean up and we're done
        await chrome.storage.local.remove([
          'repostData',
          'repostInProgress',
          'repostListingTitle'
        ]);

        console.log('[Button Injector] ✓ GraphQL repost complete - no UI interaction needed!');
        return; // Exit - we're done!
      }

      // GraphQL failed, fall through to UI approach
      console.log('[Button Injector] GraphQL approach failed, falling back to UI form filling...');
      showNotification('GraphQL failed, filling form manually...', 'info');
    }

    // Standard UI approach (fallback or when no photo IDs)
    showNotification('Filling form with extracted data...', 'info');

    // Wait for form to load
    await new Promise(resolve => setTimeout(resolve, 3000));

    console.log('[Button Injector] Auto-filling with data:', repostData);

    // Fill the form
    await fillMarketplaceForm(repostData);

    showNotification('Form filled! Please review and submit.', 'success');

    // Clear stored data
    await chrome.storage.local.remove([
      'repostData',
      'repostInProgress',
      'repostListingTitle'
    ]);

    console.log('[Button Injector] ✓ Repost workflow complete - form filled and ready for review');

  } catch (error) {
    console.error('[Button Injector] Error auto-filling:', error);
    showNotification('Error filling form: ' + error.message, 'error');
    // Don't clear data on error, so user can retry
  }
}

// Add CSS animation styles
const style = document.createElement('style');
style.textContent = `
  @keyframes slideIn {
    from {
      transform: translateX(400px);
      opacity: 0;
    }
    to {
      transform: translateX(0);
      opacity: 1;
    }
  }

  @keyframes slideOut {
    from {
      transform: translateX(0);
      opacity: 1;
    }
    to {
      transform: translateX(400px);
      opacity: 0;
    }
  }

  [data-fb-marketplace-repost="true"]:hover {
    background-color: rgba(0, 0, 0, 0.05);
  }
`;
document.head.appendChild(style);
