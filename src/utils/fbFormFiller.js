/**
 * Facebook Marketplace Form Filler
 *
 * Handles automated form filling for Facebook Marketplace listings.
 * Implements anti-detection techniques:
 * - Random delays between actions
 * - Human-like typing simulation
 * - Gradual form filling
 * - Event triggering for React state updates
 */

import { FB_SELECTORS, waitForElement } from './fbSelectors.js';
import { downloadAndUploadImages } from './fbImageHandler.js';

/**
 * Fill the Facebook Marketplace listing form
 * @param {Object} listingData - Data to fill into form
 * @returns {Promise<boolean>} Success status
 */
export async function fillMarketplaceForm(listingData) {
  console.log('[Form Filler] Starting form fill process...');

  try {
    // Fill fields in a natural order with delays
    await fillTitle(listingData.title);
    await randomDelay(1000, 2000);

    await fillPrice(listingData.price);
    await randomDelay(1000, 2000);

    await selectCategory(listingData.category);
    await randomDelay(1500, 2500);

    await selectCondition(listingData.condition);
    await randomDelay(1000, 2000);

    await fillDescription(listingData.description);
    await randomDelay(1500, 2500);

    await fillLocation(listingData.location);
    await randomDelay(1000, 2000);

    // Handle images last (takes longest)
    if (listingData.images && listingData.images.length > 0) {
      await uploadImages(listingData.images);
      await randomDelay(2000, 3000);
    }

    console.log('[Form Filler] Form filled successfully');
    return true;

  } catch (error) {
    console.error('[Form Filler] Error filling form:', error);
    throw error;
  }
}

/**
 * Fill the title field with human-like typing
 */
async function fillTitle(title) {
  if (!title) return;

  console.log('[Form Filler] Filling title...');

  const input = await waitForElement(FB_SELECTORS.FORM.TITLE_INPUT);

  // Focus the input
  input.focus();
  await randomDelay(200, 400);

  // Type with human-like speed
  await typeText(input, title);

  // Trigger events for React
  triggerInputEvents(input);
}

/**
 * Fill the price field
 */
async function fillPrice(price) {
  if (!price) return;

  console.log('[Form Filler] Filling price...');

  const input = await waitForElement(FB_SELECTORS.FORM.PRICE_INPUT);

  input.focus();
  await randomDelay(200, 400);

  // Remove any non-numeric characters
  const numericPrice = price.toString().replace(/[^0-9.]/g, '');

  await typeText(input, numericPrice);
  triggerInputEvents(input);
}

/**
 * Fill the description field
 */
async function fillDescription(description) {
  if (!description) return;

  console.log('[Form Filler] Filling description...');

  // Description might be a textarea or contenteditable div
  const textarea = document.querySelector(FB_SELECTORS.FORM.DESCRIPTION_INPUT);

  if (!textarea) {
    console.warn('[Form Filler] Description field not found');
    return;
  }

  textarea.focus();
  await randomDelay(300, 500);

  // For contenteditable divs
  if (textarea.contentEditable === 'true') {
    await typeIntoContentEditable(textarea, description);
  } else {
    await typeText(textarea, description);
  }

  triggerInputEvents(textarea);
}

/**
 * Select category from dropdown
 */
async function selectCategory(category) {
  if (!category) return;

  console.log('[Form Filler] Selecting category:', category);

  try {
    const categoryButton = await waitForElement(FB_SELECTORS.FORM.CATEGORY_BUTTON, 5000);

    // Click to open category modal
    await simulateClick(categoryButton);
    await randomDelay(500, 1000);

    // Wait for modal to appear
    const modal = await waitForElement(FB_SELECTORS.CATEGORY_MODAL.MODAL, 3000);

    // Search for category
    const searchInput = modal.querySelector(FB_SELECTORS.CATEGORY_MODAL.SEARCH_INPUT);
    if (searchInput) {
      searchInput.focus();
      await typeText(searchInput, category);
      await randomDelay(500, 1000);
    }

    // Find and click the matching category
    const categoryItems = modal.querySelectorAll(FB_SELECTORS.CATEGORY_MODAL.CATEGORY_ITEM);
    for (const item of categoryItems) {
      if (item.textContent.toLowerCase().includes(category.toLowerCase())) {
        await simulateClick(item);
        console.log('[Form Filler] Category selected');
        return;
      }
    }

    console.warn('[Form Filler] Category not found:', category);

  } catch (error) {
    console.error('[Form Filler] Error selecting category:', error);
  }
}

/**
 * Select condition from dropdown (UPDATED for real Facebook structure)
 */
async function selectCondition(condition) {
  if (!condition) return;

  console.log('[Form Filler] Selecting condition:', condition);

  try {
    const conditionDropdown = await waitForElement(FB_SELECTORS.FORM.CONDITION_DROPDOWN, 5000);

    await simulateClick(conditionDropdown);
    await randomDelay(500, 800);

    // Find span elements with dir="auto" (real FB structure)
    const spans = document.querySelectorAll('span[dir="auto"]');

    for (const span of spans) {
      // Exact match for Facebook's condition text
      if (span.innerText === condition) {
        await simulateClick(span);
        console.log('[Form Filler] Condition selected:', condition);
        return;
      }
    }

    console.warn('[Form Filler] Condition not found:', condition);

  } catch (error) {
    console.error('[Form Filler] Error selecting condition:', error);
  }
}

/**
 * Fill location field with autocomplete handling
 */
async function fillLocation(location) {
  if (!location) return;

  console.log('[Form Filler] Filling location:', location);

  try {
    const locationInput = await waitForElement(FB_SELECTORS.FORM.LOCATION_INPUT, 5000);

    locationInput.focus();
    await randomDelay(200, 400);

    await typeText(locationInput, location);
    triggerInputEvents(locationInput);

    // Wait for autocomplete suggestions
    await randomDelay(1000, 1500);

    // Try to select first suggestion
    const suggestions = document.querySelector(FB_SELECTORS.LOCATION.SUGGESTIONS);
    if (suggestions) {
      const firstSuggestion = suggestions.querySelector(FB_SELECTORS.LOCATION.SUGGESTION_ITEM);
      if (firstSuggestion) {
        await simulateClick(firstSuggestion);
        console.log('[Form Filler] Location selected from autocomplete');
      }
    }

  } catch (error) {
    console.error('[Form Filler] Error filling location:', error);
  }
}

/**
 * Upload images to the form
 */
async function uploadImages(imageUrls) {
  if (!imageUrls || imageUrls.length === 0) return;

  console.log('[Form Filler] Uploading images:', imageUrls.length);

  try {
    // Find the file input (might be hidden)
    let fileInput = document.querySelector(FB_SELECTORS.FORM.IMAGE_INPUT);

    // If not found, try clicking the upload button to reveal it
    if (!fileInput) {
      const uploadButton = await waitForElement(FB_SELECTORS.FORM.IMAGE_UPLOAD_BUTTON, 5000);
      await simulateClick(uploadButton);
      await randomDelay(500, 1000);

      fileInput = document.querySelector(FB_SELECTORS.FORM.IMAGE_INPUT);
    }

    if (!fileInput) {
      throw new Error('Could not find image upload input');
    }

    // Use the image handler to download and upload
    await downloadAndUploadImages(imageUrls, fileInput);

    console.log('[Form Filler] Images uploaded successfully');

  } catch (error) {
    console.error('[Form Filler] Error uploading images:', error);
    throw error;
  }
}

/**
 * Submit the form
 */
export async function submitForm() {
  console.log('[Form Filler] Submitting form...');

  try {
    // Look for Next or Publish button
    let submitButton = document.querySelector(FB_SELECTORS.FORM.PUBLISH_BUTTON);

    if (!submitButton) {
      submitButton = document.querySelector(FB_SELECTORS.FORM.NEXT_BUTTON);
    }

    if (!submitButton) {
      throw new Error('Could not find submit button');
    }

    // Add a final delay before submission
    await randomDelay(1000, 2000);

    await simulateClick(submitButton);

    console.log('[Form Filler] Form submitted');
    return true;

  } catch (error) {
    console.error('[Form Filler] Error submitting form:', error);
    throw error;
  }
}

// ============================================================================
// UTILITY FUNCTIONS - Anti-detection and event simulation
// ============================================================================

/**
 * Type text character by character with random delays (human-like)
 */
export async function typeText(element, text) {
  element.value = ''; // Clear first

  // Trigger input event for clearing
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));

  for (const char of text) {
    element.value += char;

    // Dispatch input event after each character (React listens to this)
    element.dispatchEvent(new Event('input', { bubbles: true }));

    // Random delay between characters (50-150ms)
    await randomDelay(50, 150);

    // Occasional longer pause (simulates thinking)
    if (Math.random() < 0.1) {
      await randomDelay(200, 500);
    }
  }

  // Dispatch final events (React form validation)
  element.dispatchEvent(new Event('input', { bubbles: true }));
  element.dispatchEvent(new Event('change', { bubbles: true }));
  element.dispatchEvent(new Event('blur', { bubbles: true }));
}

/**
 * Type into contenteditable div
 */
async function typeIntoContentEditable(element, text) {
  element.textContent = '';
  element.focus();

  // Use execCommand for contenteditable (triggers React events better)
  for (const char of text) {
    document.execCommand('insertText', false, char);
    await randomDelay(50, 150);

    if (Math.random() < 0.1) {
      await randomDelay(200, 500);
    }
  }
}

/**
 * Simulate a realistic click with mouse events
 */
export async function simulateClick(element) {
  // Scroll element into view
  element.scrollIntoView({ behavior: 'smooth', block: 'center' });
  await randomDelay(200, 400);

  // Create and dispatch mouse events
  const events = ['mousedown', 'mouseup', 'click'];

  for (const eventType of events) {
    const event = new MouseEvent(eventType, {
      bubbles: true,
      cancelable: true,
      view: window,
      clientX: element.getBoundingClientRect().left + element.offsetWidth / 2,
      clientY: element.getBoundingClientRect().top + element.offsetHeight / 2
    });

    element.dispatchEvent(event);

    // Small delay between events
    if (eventType !== 'click') {
      await randomDelay(50, 100);
    }
  }
}

/**
 * Trigger input events for React to detect changes
 */
function triggerInputEvents(element) {
  // React listens to multiple events
  const events = [
    new Event('input', { bubbles: true }),
    new Event('change', { bubbles: true }),
    new Event('blur', { bubbles: true })
  ];

  events.forEach(event => element.dispatchEvent(event));
}

/**
 * Random delay between min and max milliseconds
 */
export function randomDelay(min, max) {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min;
  return new Promise(resolve => setTimeout(resolve, delay));
}

/**
 * Validate that all required fields are filled
 */
export function validateForm(listingData) {
  const errors = [];

  if (!listingData.title || listingData.title.length < 3) {
    errors.push('Title is required (minimum 3 characters)');
  }

  if (!listingData.price || parseFloat(listingData.price) <= 0) {
    errors.push('Valid price is required');
  }

  if (!listingData.category) {
    errors.push('Category is required');
  }

  if (!listingData.description || listingData.description.length < 10) {
    errors.push('Description is required (minimum 10 characters)');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Get current form state (for debugging)
 */
export function getCurrentFormState() {
  return {
    title: document.querySelector(FB_SELECTORS.FORM.TITLE_INPUT)?.value || '',
    price: document.querySelector(FB_SELECTORS.FORM.PRICE_INPUT)?.value || '',
    description: document.querySelector(FB_SELECTORS.FORM.DESCRIPTION_INPUT)?.textContent || '',
    imagesCount: document.querySelectorAll(FB_SELECTORS.FORM.IMAGE_PREVIEW).length
  };
}
