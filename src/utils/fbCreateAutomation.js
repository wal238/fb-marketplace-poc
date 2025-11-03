/**
 * Facebook Marketplace Create Page Automation
 *
 * Handles the complete flow:
 * 1. Navigate to /marketplace/create
 * 2. Click "Item for Sale"
 * 3. Fill all form fields
 * 4. Upload images
 * 5. Click Next → Publish
 * 6. Extract listing URL
 */

import { FB_SELECTORS, selectCondition, selectCategoryByHeader, waitForElement } from './fbSelectors.js';
import { simulateClick, typeText, randomDelay } from './fbFormFiller.js';

/**
 * Check if we're on the initial create page (before selecting listing type)
 */
export function isCreateHomePage() {
  return window.location.href.includes('/marketplace/create') &&
         !window.location.href.includes('/marketplace/create/item');
}

/**
 * Check if we're on the item creation form page
 */
export function isCreateItemPage() {
  return window.location.href.includes('/marketplace/create/item') ||
         window.location.href === 'https://www.facebook.com/marketplace/create/';
}

/**
 * Main handler for create page automation
 * Called when create page loads with pending listing data
 */
export async function handleCreatePageAutomation() {
  console.log('[Create Automation] Checking for pending listing...');

  // Check if we have a pending listing to post
  const { createListingInProgress, pendingListing } = await chrome.storage.local.get([
    'createListingInProgress',
    'pendingListing'
  ]);

  if (!createListingInProgress || !pendingListing) {
    console.log('[Create Automation] No pending listing found');
    return;
  }

  console.log('[Create Automation] Found pending listing:', pendingListing);

  try {
    // Step 1: If on homepage, click "Item for Sale"
    if (isCreateHomePage()) {
      await clickItemForSale();
      // Wait for navigation to item creation page
      await new Promise(resolve => setTimeout(resolve, 3000));
    }

    // Step 2: Wait for form to load
    console.log('[Create Automation] Waiting for form to load...');
    await new Promise(resolve => setTimeout(resolve, 3000));

    // Step 3: Fill the form
    showNotification('Filling form with your listing data...', 'info');
    await fillCreateForm(pendingListing);

    // Step 4: Upload images
    showNotification('Uploading images...', 'info');
    await uploadImages(pendingListing.images);

    // Step 5: Wait a moment for everything to settle
    await randomDelay(2000, 3000);

    // Step 6: Click "Next" button
    console.log('[Create Automation] Looking for Next button...');
    showNotification('Clicking Next...', 'info');
    const nextButton = await findNextButton();
    if (nextButton) {
      await simulateClick(nextButton);
      await randomDelay(2000, 3000);
      console.log('[Create Automation] ✓ Clicked Next button');
    } else {
      console.warn('[Create Automation] Next button not found');
    }

    // Step 7: Click "Publish" button
    console.log('[Create Automation] Looking for Publish button...');
    showNotification('Clicking Publish...', 'info');
    const publishButton = await findPublishButton();
    if (publishButton) {
      await simulateClick(publishButton);
      await randomDelay(2000, 3000);
      console.log('[Create Automation] ✓ Clicked Publish button');
      showNotification('Listing published successfully!', 'success');
    } else {
      console.warn('[Create Automation] Publish button not found');
      showNotification('Form filled! Please click Publish manually.', 'success');
    }

    // Clear stored data
    await chrome.storage.local.remove(['createListingInProgress', 'pendingListing']);

    console.log('[Create Automation] ✓ Automation complete');

  } catch (error) {
    console.error('[Create Automation] Error during automation:', error);
    showNotification('Error: ' + error.message, 'error');
    // Don't clear storage on error so user can retry
  }
}

/**
 * Click the "Item for Sale" button on create homepage
 */
async function clickItemForSale() {
  console.log('[Create Automation] Looking for "Item for Sale" button...');

  showNotification('Selecting "Item for Sale"...', 'info');

  // Wait for the create page to load
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Strategy 1: Find by aria-label
  let itemButton = document.querySelector('[aria-label*="Item for sale"]') ||
                   document.querySelector('[aria-label*="Item for Sale"]');

  // Strategy 2: Find by text content
  if (!itemButton) {
    const allButtons = document.querySelectorAll('[role="button"], button, a');
    for (const btn of allButtons) {
      const text = btn.textContent || '';
      if (text.toLowerCase().includes('item for sale')) {
        itemButton = btn;
        break;
      }
    }
  }

  // Strategy 3: Find the first prominent button/card
  if (!itemButton) {
    // The Item for Sale option is usually the first clickable card
    itemButton = document.querySelector('[role="button"][tabindex="0"]');
  }

  if (!itemButton) {
    throw new Error('Could not find "Item for Sale" button');
  }

  console.log('[Create Automation] ✓ Found "Item for Sale" button');

  // Click it
  await simulateClick(itemButton);
  await randomDelay(1000, 1500);

  console.log('[Create Automation] ✓ Clicked "Item for Sale"');
}

/**
 * Fill the create listing form with data
 */
async function fillCreateForm(listingData) {
  console.log('[Create Automation] Filling form fields...');

  try {
    // Title - use multiple strategies to find it
    console.log('[Create Automation] Filling title...');
    let titleInput = await findTitleInput();
    if (!titleInput) {
      throw new Error('Could not find title input');
    }
    console.log('[Create Automation] Title input ID:', titleInput.id, 'value:', titleInput.value);
    await simulateClick(titleInput);
    await randomDelay(200, 400);
    titleInput.value = '';
    await typeText(titleInput, listingData.title);
    console.log('[Create Automation] ✓ Title filled');

    // Price
    console.log('[Create Automation] Filling price...');
    let priceInput = await findPriceInput();
    if (!priceInput) {
      throw new Error('Could not find price input');
    }
    console.log('[Create Automation] Price input ID:', priceInput.id, 'value:', priceInput.value);

    // Safety check: ensure price input is not the same as title input
    if (priceInput === titleInput) {
      console.error('[Create Automation] ERROR: Price input is the same as title input!');
      // Try to find the second text input instead
      const allTextInputs = document.querySelectorAll('input[type="text"]');
      console.log('[Create Automation] Found', allTextInputs.length, 'text inputs total');
      if (allTextInputs.length > 1) {
        priceInput = allTextInputs[1];
        console.log('[Create Automation] Using second text input as price. ID:', priceInput.id);
      } else {
        throw new Error('Could not find distinct price input');
      }
    }

    await simulateClick(priceInput);
    await randomDelay(200, 400);
    priceInput.value = '';
    await typeText(priceInput, listingData.price.toString());
    console.log('[Create Automation] ✓ Price filled');

    // Category
    if (listingData.category) {
      console.log('[Create Automation] Selecting category:', listingData.category);
      await selectCategory(listingData.category);
      console.log('[Create Automation] ✓ Category selected');
    }

    // Condition
    if (listingData.condition) {
      console.log('[Create Automation] Selecting condition:', listingData.condition);
      await selectCondition(listingData.condition);
      console.log('[Create Automation] ✓ Condition selected');
    }

    // Description
    console.log('[Create Automation] Filling description...');
    let descriptionInput = await findDescriptionInput();
    if (!descriptionInput) {
      throw new Error('Could not find description input');
    }
    await simulateClick(descriptionInput);
    await randomDelay(200, 400);
    if (descriptionInput.tagName === 'TEXTAREA') {
      descriptionInput.value = '';
      await typeText(descriptionInput, listingData.description);
    } else {
      // For contenteditable
      descriptionInput.textContent = '';
      descriptionInput.focus();
      for (const char of listingData.description) {
        document.execCommand('insertText', false, char);
        await randomDelay(50, 150);
      }
    }
    console.log('[Create Automation] ✓ Description filled');

    // Location
    if (listingData.location) {
      console.log('[Create Automation] Filling location...');
      let locationInput = await findLocationInput();
      if (!locationInput) {
        console.warn('[Create Automation] Could not find location input, skipping...');
      } else {
        await simulateClick(locationInput);
        await randomDelay(200, 400);
        locationInput.value = '';
        await typeText(locationInput, listingData.location);

        console.log('[Create Automation] Typed location, waiting for dropdown...');

        // Wait longer for location autocomplete dropdown to appear
        await randomDelay(2500, 3000);

        // Try to find location dropdown multiple times
        let firstOption = null;
        let attempts = 0;
        const maxAttempts = 5;

        while (!firstOption && attempts < maxAttempts) {
          firstOption = document.querySelector('li[role="option"]');
          if (!firstOption) {
            console.log('[Create Automation] Attempt', attempts + 1, '- No options found, waiting...');
            await randomDelay(500, 800);
            attempts++;
          }
        }

        if (firstOption) {
          const optionText = firstOption.textContent?.substring(0, 50) || 'Unknown';
          console.log('[Create Automation] Found location option:', optionText);
          await simulateClick(firstOption);
          await randomDelay(300, 500);
          console.log('[Create Automation] ✓ Clicked first location option');
        } else {
          console.warn('[Create Automation] No location options found after', maxAttempts, 'attempts, pressing Enter');
          locationInput.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
        }

        console.log('[Create Automation] ✓ Location filled');
      }
    }

    // Delivery options (if available)
    if (listingData.deliveryOptions) {
      await selectDeliveryOptions(listingData.deliveryOptions);
    }

    console.log('[Create Automation] ✓ All form fields filled');

  } catch (error) {
    console.error('[Create Automation] Error filling form:', error);
    throw error;
  }
}

/**
 * Select category from dropdown
 */
async function selectCategory(category) {
  console.log('[Create Automation] Selecting category:', category);

  // Step 1: Find the category label/combobox
  const allLabels = document.querySelectorAll('label[role="combobox"]');
  let categoryLabel = null;

  for (const label of allLabels) {
    const text = label.textContent || '';
    if (text.includes('Category')) {
      categoryLabel = label;
      console.log('[Create Automation] Found category combobox');
      break;
    }
  }

  if (!categoryLabel) {
    console.warn('[Create Automation] Category selector not found, skipping...');
    return;
  }

  // Step 2: Click to open dropdown
  await simulateClick(categoryLabel);
  await randomDelay(800, 1200);
  console.log('[Create Automation] Clicked category dropdown');

  // Step 3: Wait for dropdown to appear
  await new Promise(resolve => setTimeout(resolve, 500));

  // Step 4: Find the category option button
  const allButtons = document.querySelectorAll('div[role="button"]');
  console.log('[Create Automation] Found', allButtons.length, 'buttons in dropdown');

  for (const button of allButtons) {
    const text = button.textContent || '';
    // Check if this button contains the category text
    if (text.includes(category)) {
      console.log('[Create Automation] Found category option:', text.substring(0, 50));
      await simulateClick(button);
      await randomDelay(300, 500);
      console.log('[Create Automation] ✓ Category selected:', category);
      return;
    }
  }

  console.warn('[Create Automation] Could not find category:', category);
}

/**
 * Select delivery options checkboxes
 */
async function selectDeliveryOptions(deliveryOptions) {
  console.log('[Create Automation] Setting delivery options...');

  // This is highly dependent on Facebook's current UI
  // May need to be adjusted based on actual form structure

  const optionMap = {
    localPickup: 'Local pickup',
    shipping: 'Shipping',
    meetInPerson: 'Meet in person'
  };

  for (const [key, label] of Object.entries(optionMap)) {
    if (deliveryOptions[key]) {
      // Try to find checkbox by label text
      const allLabels = document.querySelectorAll('label, span');
      for (const el of allLabels) {
        if ((el.textContent || '').toLowerCase().includes(label.toLowerCase())) {
          const checkbox = el.querySelector('input[type="checkbox"]') ||
                          el.closest('label')?.querySelector('input[type="checkbox"]');

          if (checkbox && !checkbox.checked) {
            await simulateClick(checkbox);
            await randomDelay(200, 400);
            console.log('[Create Automation] ✓ Enabled:', label);
          }
          break;
        }
      }
    }
  }
}

/**
 * Upload images using DataTransfer API
 */
async function uploadImages(images) {
  if (!images || images.length === 0) {
    console.log('[Create Automation] No images to upload');
    return;
  }

  console.log('[Create Automation] Uploading', images.length, 'images...');

  try {
    // Find the image input element - try multiple strategies
    let imageInput = document.querySelector('input[type="file"][accept*="image"][multiple]');

    if (!imageInput) {
      imageInput = document.querySelector('input[type="file"][accept*="image"]');
    }

    if (!imageInput) {
      throw new Error('Could not find image input element');
    }

    console.log('[Create Automation] Found image input:', imageInput.accept);

    // Convert base64 images back to File objects
    const files = await Promise.all(
      images.map(async (img, index) => {
        // Convert base64 to Blob
        const response = await fetch(img.data);
        const blob = await response.blob();

        // Create File object
        const file = new File([blob], img.name || `image-${index}.jpg`, {
          type: blob.type || 'image/jpeg'
        });

        console.log('[Create Automation] Created file:', file.name, file.type, file.size);
        return file;
      })
    );

    console.log('[Create Automation] Converted', files.length, 'images to File objects');

    // Create DataTransfer and add files
    const dataTransfer = new DataTransfer();
    files.forEach(file => {
      dataTransfer.items.add(file);
      console.log('[Create Automation] Added file to DataTransfer:', file.name);
    });

    console.log('[Create Automation] DataTransfer has', dataTransfer.files.length, 'files');

    // Set files on input
    imageInput.files = dataTransfer.files;
    console.log('[Create Automation] Set files on input, input.files.length:', imageInput.files.length);

    // Trigger change event
    imageInput.dispatchEvent(new Event('change', { bubbles: true }));
    imageInput.dispatchEvent(new Event('input', { bubbles: true }));

    // Also try triggering on parent elements (sometimes React listens higher up)
    if (imageInput.parentElement) {
      imageInput.parentElement.dispatchEvent(new Event('change', { bubbles: true }));
    }

    console.log('[Create Automation] ✓ Triggered change events, waiting for processing...');

    // Wait for images to upload
    await randomDelay(3000, 4000);

    console.log('[Create Automation] ✓ Images should be uploaded');

  } catch (error) {
    console.error('[Create Automation] Error uploading images:', error);
    throw new Error('Failed to upload images: ' + error.message);
  }
}

/**
 * Click the Next button (if needed)
 */
export async function clickNext() {
  console.log('[Create Automation] Looking for Next button...');

  const nextButton = await findButton(['Next', 'Continue', 'Review']);

  if (!nextButton) {
    console.warn('[Create Automation] Next button not found');
    return false;
  }

  await simulateClick(nextButton);
  await randomDelay(1000, 1500);

  console.log('[Create Automation] ✓ Clicked Next');
  return true;
}

/**
 * Click the Publish button
 */
export async function clickPublish() {
  console.log('[Create Automation] Looking for Publish button...');

  const publishButton = await findButton(['Publish', 'Post', 'Submit']);

  if (!publishButton) {
    console.warn('[Create Automation] Publish button not found');
    return false;
  }

  await simulateClick(publishButton);
  await randomDelay(1000, 2000);

  console.log('[Create Automation] ✓ Clicked Publish');
  return true;
}

/**
 * Extract listing URL after successful publish
 */
export async function extractListingUrl() {
  console.log('[Create Automation] Waiting for listing to be created...');

  // Wait for potential redirect or success message
  await new Promise(resolve => setTimeout(resolve, 5000));

  // Strategy 1: Check if URL changed to listing page
  if (window.location.href.includes('/marketplace/item/')) {
    const url = window.location.href;
    console.log('[Create Automation] ✓ Listing URL:', url);
    return url;
  }

  // Strategy 2: Look for success message with link
  const links = document.querySelectorAll('a[href*="/marketplace/item/"]');
  if (links.length > 0) {
    const url = links[0].href;
    console.log('[Create Automation] ✓ Found listing URL in page:', url);
    return url;
  }

  // Strategy 3: Check "Your Listings" or similar redirect
  if (window.location.href.includes('/marketplace/you/selling')) {
    console.log('[Create Automation] Redirected to Your Listings page');
    return 'https://www.facebook.com/marketplace/you/selling';
  }

  console.warn('[Create Automation] Could not extract listing URL');
  return null;
}

/**
 * Helper: Find input by label text
 */
function findInputByLabel(labelText, inputType = 'text') {
  console.log(`[Create Automation] Looking for input/textarea with label: "${labelText}"`);

  // Strategy: Find span with exact text, then find input/textarea sibling
  // First, try to find spans specifically (most specific elements)
  const allSpans = document.querySelectorAll('span');

  for (const span of allSpans) {
    const text = span.textContent?.trim();

    // Must be exact match (not parent container)
    if (text === labelText) {
      console.log(`[Create Automation] Found span with text "${labelText}"`);

      // Check parent's children (span and input are siblings in parent)
      const parent = span.parentElement;
      if (parent) {
        // Look for input or textarea
        const input = parent.querySelector(`input[type="${inputType}"]`) || parent.querySelector('textarea');
        if (input) {
          console.log('[Create Automation] Found input/textarea in same parent as span');
          return input;
        }
      }

      // Check if parent is a label
      const label = span.closest('label');
      if (label) {
        const input = label.querySelector(`input[type="${inputType}"]`) || label.querySelector('textarea');
        if (input) {
          console.log('[Create Automation] Found input/textarea inside label');
          return input;
        }
      }
    }
  }

  // Fallback: Search all elements
  const allElements = document.querySelectorAll('label, div');
  for (const element of allElements) {
    const text = element.textContent?.trim();

    if (text === labelText) {
      console.log(`[Create Automation] Found ${element.tagName} with text "${labelText}"`);

      const label = element.closest('label');
      if (label) {
        const input = label.querySelector(`input[type="${inputType}"], textarea`);
        if (input) {
          console.log('[Create Automation] Found input/textarea inside label (fallback)');
          return input;
        }
      }
    }
  }

  console.warn(`[Create Automation] Could not find input/textarea for label "${labelText}"`);
  return null;
}

/**
 * Helper: Find title input
 */
async function findTitleInput() {
  console.log('[Create Automation] Searching for title input...');

  // Wait a moment for page to fully load
  await new Promise(resolve => setTimeout(resolve, 2000));

  // Strategy 1: Find by label text "Title"
  let input = findInputByLabel('Title');
  if (input) {
    console.log('[Create Automation] Found title via label text');
    return input;
  }

  // Strategy 2: Try aria-label
  input = document.querySelector('input[aria-label="Title"]');
  if (input) {
    console.log('[Create Automation] Found title via aria-label');
    return input;
  }

  // Strategy 3: Find first text input (title is usually first)
  const textInputs = document.querySelectorAll('input[type="text"]');
  if (textInputs.length > 0) {
    console.log('[Create Automation] Found title as first text input');
    return textInputs[0];
  }

  // Strategy 4: Find input without type (defaults to text)
  const allInputs = document.querySelectorAll('input:not([type="hidden"]):not([type="file"])');
  for (const input of allInputs) {
    const type = input.getAttribute('type');
    if (!type || type === 'text') {
      console.log('[Create Automation] Found title as first input');
      return input;
    }
  }

  console.error('[Create Automation] Could not find title input');
  return null;
}

/**
 * Helper: Find price input
 */
async function findPriceInput() {
  console.log('[Create Automation] Searching for price input...');

  // Strategy 1: Find by label text "Price"
  let input = findInputByLabel('Price');
  if (input) {
    console.log('[Create Automation] Found price via label text');
    return input;
  }

  // Strategy 2: Try aria-label with "Price"
  input = document.querySelector('input[aria-label*="Price"]') ||
          document.querySelector('input[aria-label*="price"]');
  if (input) {
    console.log('[Create Automation] Found price via aria-label');
    return input;
  }

  // Strategy 3: Find input with autocomplete="off" (price has this, title doesn't)
  const autoCompleteOffInputs = document.querySelectorAll('input[type="text"][autocomplete="off"]');
  if (autoCompleteOffInputs.length > 0) {
    console.log('[Create Automation] Found price via autocomplete="off"');
    return autoCompleteOffInputs[0];
  }

  // Strategy 4: Find input with $ in value or placeholder
  const allInputs = document.querySelectorAll('input[type="text"]');
  for (const input of allInputs) {
    const value = input.value || '';
    const placeholder = input.placeholder || '';
    if (value.includes('$') || placeholder.includes('$')) {
      console.log('[Create Automation] Found price via $ symbol');
      return input;
    }
  }

  // Strategy 5: Second text input (after title)
  const textInputs = document.querySelectorAll('input[type="text"]');
  if (textInputs.length > 1) {
    console.log('[Create Automation] Found price as second text input');
    return textInputs[1];
  }

  console.error('[Create Automation] Could not find price input');
  return null;
}

/**
 * Helper: Find description textarea
 */
async function findDescriptionInput() {
  console.log('[Create Automation] Searching for description input...');

  // Strategy 1: Find by label text "Description"
  let input = findInputByLabel('Description');
  if (input) {
    console.log('[Create Automation] Found description via label text');
    return input;
  }

  // Strategy 2: Try aria-label
  let textarea = document.querySelector('textarea[aria-label="Description"]') ||
                 document.querySelector('textarea[aria-label*="description"]');
  if (textarea) {
    console.log('[Create Automation] Found description via aria-label');
    return textarea;
  }

  // Strategy 3: Find any textarea (usually only one on create page)
  const textareas = document.querySelectorAll('textarea');
  if (textareas.length > 0) {
    console.log('[Create Automation] Found description as first textarea');
    return textareas[0];
  }

  // Strategy 4: Find contenteditable div
  const contentEditables = document.querySelectorAll('[contenteditable="true"]');
  if (contentEditables.length > 0) {
    console.log('[Create Automation] Found description as contenteditable div');
    return contentEditables[0];
  }

  console.error('[Create Automation] Could not find description input');
  return null;
}

/**
 * Helper: Find location input
 */
async function findLocationInput() {
  console.log('[Create Automation] Searching for location input...');

  // Strategy 1: Find by label text "Location"
  let input = findInputByLabel('Location');
  if (input) {
    console.log('[Create Automation] Found location via label text');
    return input;
  }

  // Strategy 2: Try aria-label with location/zip
  input = document.querySelector('input[aria-label*="location"]') ||
          document.querySelector('input[aria-label*="Location"]') ||
          document.querySelector('input[aria-label*="Zip"]') ||
          document.querySelector('input[aria-label*="zip"]');
  if (input) {
    console.log('[Create Automation] Found location via aria-label');
    return input;
  }

  // Strategy 3: Find input with location-related placeholder
  const allInputs = document.querySelectorAll('input[type="text"]');
  for (const input of allInputs) {
    const placeholder = (input.placeholder || '').toLowerCase();
    if (placeholder.includes('location') ||
        placeholder.includes('zip') ||
        placeholder.includes('postal')) {
      console.log('[Create Automation] Found location via placeholder');
      return input;
    }
  }

  // Strategy 4: Third or fourth text input (after title and price)
  const textInputs = document.querySelectorAll('input[type="text"]');
  if (textInputs.length > 2) {
    console.log('[Create Automation] Found location as third/fourth text input');
    return textInputs[2] || textInputs[3];
  }

  console.error('[Create Automation] Could not find location input');
  return null;
}

/**
 * Helper: Find button by text content
 */
async function findButton(textOptions) {
  const buttons = document.querySelectorAll('button, [role="button"], a');

  for (const button of buttons) {
    const text = button.textContent || '';
    const ariaLabel = button.getAttribute('aria-label') || '';

    for (const option of textOptions) {
      if (text.toLowerCase().includes(option.toLowerCase()) ||
          ariaLabel.toLowerCase().includes(option.toLowerCase())) {
        return button;
      }
    }
  }

  return null;
}

/**
 * Show notification to user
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

  document.body.appendChild(notification);

  // Auto-remove after 4 seconds
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 4000);
}

/**
 * Helper: Find Next button
 */
async function findNextButton() {
  console.log('[Create Automation] Searching for Next button...');

  // Strategy 1: Find by aria-label
  let button = document.querySelector('div[aria-label="Next"][role="button"]');
  if (button) {
    console.log('[Create Automation] Found Next button via aria-label');
    return button;
  }

  // Strategy 2: Find by text content "Next"
  const allButtons = document.querySelectorAll('div[role="button"], button');
  for (const btn of allButtons) {
    const text = btn.textContent?.trim();
    if (text === 'Next') {
      console.log('[Create Automation] Found Next button via text');
      return btn;
    }
  }

  // Strategy 3: Find span with text "Next" and traverse up
  const allSpans = document.querySelectorAll('span');
  for (const span of allSpans) {
    if (span.textContent?.trim() === 'Next') {
      const button = span.closest('div[role="button"]') || span.closest('button');
      if (button) {
        console.log('[Create Automation] Found Next button via span traversal');
        return button;
      }
    }
  }

  console.warn('[Create Automation] Could not find Next button');
  return null;
}

/**
 * Helper: Find Publish button
 */
async function findPublishButton() {
  console.log('[Create Automation] Searching for Publish button...');

  // Wait a moment for page transition
  await randomDelay(1000, 1500);

  // Strategy 1: Find by aria-label
  let button = document.querySelector('div[aria-label="Publish"][role="button"]');
  if (button) {
    console.log('[Create Automation] Found Publish button via aria-label');
    return button;
  }

  // Strategy 2: Find by text content "Publish"
  const allButtons = document.querySelectorAll('div[role="button"], button');
  for (const btn of allButtons) {
    const text = btn.textContent?.trim();
    if (text === 'Publish') {
      console.log('[Create Automation] Found Publish button via text');
      return btn;
    }
  }

  // Strategy 3: Find span with text "Publish" and traverse up
  const allSpans = document.querySelectorAll('span');
  for (const span of allSpans) {
    if (span.textContent?.trim() === 'Publish') {
      const button = span.closest('div[role="button"]') || span.closest('button');
      if (button) {
        console.log('[Create Automation] Found Publish button via span traversal');
        return button;
      }
    }
  }

  console.warn('[Create Automation] Could not find Publish button');
  return null;
}
