/**
 * Content Script - Facebook Marketplace
 *
 * Runs on Facebook Marketplace pages to:
 * 1. Detect page type (listing view, create form, etc.)
 * 2. Extract listing data when viewing an ad
 * 3. Handle form filling when creating/reposting
 * 4. Communicate with background script and popup
 */

import { isFacebookMarketplacePage, isListingPage, isCreateListingPage } from './utils/fbSelectors.js';
import { extractAllData } from './utils/fbExtractor.js';
import { fillMarketplaceForm, submitForm, validateForm } from './utils/fbFormFiller.js';
import {
  isYourListingsPage,
  isEditListingPage,
  initializeButtonInjection,
  handleExtractFromEditPage,
  handleRepostFromListing,
  handleAutoFillOnCreate
} from './utils/fbButtonInjector.js';
import {
  isCreateHomePage,
  isCreateItemPage,
  handleCreatePageAutomation
} from './utils/fbCreateAutomation.js';

// State
let currentPageType = null;
let extractedData = null;

/**
 * Initialize content script
 */
function init() {
  console.log('[Content Script] Initializing on Facebook Marketplace...');

  // Detect page type
  detectPageType();

  // Listen for messages from popup/background
  chrome.runtime.onMessage.addListener(handleMessage);

  // Monitor URL changes (Facebook is SPA)
  observeUrlChanges();

  // Initialize button injection on "Your Listings" page
  if (isYourListingsPage()) {
    console.log('[Content Script] On "Your Listings" page, initializing button injection');
    initializeButtonInjection();
  }

  // Handle extraction from edit page (repost flow step 1)
  if (isEditListingPage()) {
    console.log('[Content Script] On edit page, handling extraction');
    handleExtractFromEditPage();
  }

  // Handle repost flow from listing page
  if (isListingPage()) {
    handleRepostFromListing();
  }

  // Handle auto-fill on create page (repost flow step 2)
  if (isCreateListingPage()) {
    handleAutoFillOnCreate();
  }

  // Handle new listing creation from popup form
  if (isCreateHomePage() || isCreateItemPage()) {
    console.log('[Content Script] On create page, checking for automation...');
    handleCreatePageAutomation();
  }

  // Notify background that we're ready
  chrome.runtime.sendMessage({
    type: 'CONTENT_SCRIPT_READY',
    pageType: currentPageType,
    url: window.location.href
  });

  console.log('[Content Script] Initialized, page type:', currentPageType);
}

/**
 * Detect what type of FB Marketplace page we're on
 */
function detectPageType() {
  if (isCreateListingPage()) {
    currentPageType = 'create_listing';
  } else if (isEditListingPage()) {
    currentPageType = 'edit_listing';
  } else if (isListingPage()) {
    currentPageType = 'listing_view';
  } else if (isYourListingsPage()) {
    currentPageType = 'your_listings';
  } else if (isFacebookMarketplacePage()) {
    currentPageType = 'marketplace_browse';
  } else {
    currentPageType = 'unknown';
  }

  return currentPageType;
}

/**
 * Handle messages from popup or background script
 */
async function handleMessage(message, sender, sendResponse) {
  console.log('[Content Script] Received message:', message.type);

  try {
    switch (message.type) {
      case 'GET_PAGE_TYPE':
        sendResponse({ pageType: detectPageType() });
        break;

      case 'EXTRACT_LISTING_DATA':
        await handleExtractData(sendResponse);
        return true; // Keep channel open for async response

      case 'FILL_FORM':
        await handleFillForm(message.data, sendResponse);
        return true;

      case 'SUBMIT_FORM':
        await handleSubmitForm(sendResponse);
        return true;

      case 'VALIDATE_FORM':
        handleValidateForm(message.data, sendResponse);
        break;

      case 'NAVIGATE_TO_CREATE':
        handleNavigateToCreate(sendResponse);
        break;

      default:
        console.warn('[Content Script] Unknown message type:', message.type);
        sendResponse({ success: false, error: 'Unknown message type' });
    }
  } catch (error) {
    console.error('[Content Script] Error handling message:', error);
    sendResponse({ success: false, error: error.message });
  }

  return false;
}

/**
 * Extract listing data from current page
 */
async function handleExtractData(sendResponse) {
  console.log('[Content Script] Extracting listing data...');

  try {
    if (currentPageType !== 'listing_view') {
      throw new Error('Not on a listing page. Please navigate to a listing first.');
    }

    extractedData = await extractAllData();

    console.log('[Content Script] Data extracted successfully:', extractedData);

    sendResponse({
      success: true,
      data: extractedData
    });

  } catch (error) {
    console.error('[Content Script] Extraction error:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Fill the create listing form
 */
async function handleFillForm(listingData, sendResponse) {
  console.log('[Content Script] Filling form with data...');

  try {
    if (currentPageType !== 'create_listing') {
      throw new Error('Not on create listing page. Please navigate to create page first.');
    }

    // Validate data before filling
    const validation = validateForm(listingData);
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`);
    }

    // Fill the form
    await fillMarketplaceForm(listingData);

    console.log('[Content Script] Form filled successfully');

    sendResponse({
      success: true,
      message: 'Form filled successfully'
    });

  } catch (error) {
    console.error('[Content Script] Form filling error:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Submit the form
 */
async function handleSubmitForm(sendResponse) {
  console.log('[Content Script] Submitting form...');

  try {
    if (currentPageType !== 'create_listing') {
      throw new Error('Not on create listing page');
    }

    await submitForm();

    console.log('[Content Script] Form submitted');

    sendResponse({
      success: true,
      message: 'Form submitted successfully'
    });

  } catch (error) {
    console.error('[Content Script] Submission error:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Validate form data
 */
function handleValidateForm(listingData, sendResponse) {
  const validation = validateForm(listingData);

  sendResponse({
    success: true,
    validation
  });
}

/**
 * Navigate to create listing page
 */
function handleNavigateToCreate(sendResponse) {
  console.log('[Content Script] Navigating to create listing page...');

  try {
    // Facebook Marketplace create listing URL
    const createUrl = 'https://www.facebook.com/marketplace/create';

    window.location.href = createUrl;

    sendResponse({
      success: true,
      message: 'Navigating to create page...'
    });

  } catch (error) {
    console.error('[Content Script] Navigation error:', error);
    sendResponse({
      success: false,
      error: error.message
    });
  }
}

/**
 * Observe URL changes in Facebook's SPA
 */
function observeUrlChanges() {
  let lastUrl = window.location.href;

  // Use MutationObserver to detect page changes
  const observer = new MutationObserver(() => {
    const currentUrl = window.location.href;

    if (currentUrl !== lastUrl) {
      console.log('[Content Script] URL changed:', currentUrl);
      lastUrl = currentUrl;

      // Re-detect page type
      const newPageType = detectPageType();

      if (newPageType !== currentPageType) {
        console.log('[Content Script] Page type changed:', currentPageType, '->', newPageType);
        currentPageType = newPageType;

        // Notify background
        chrome.runtime.sendMessage({
          type: 'PAGE_TYPE_CHANGED',
          pageType: currentPageType,
          url: currentUrl
        });
      }
    }
  });

  observer.observe(document.body, {
    childList: true,
    subtree: true
  });

  // Also listen to popstate (browser back/forward)
  window.addEventListener('popstate', () => {
    const newPageType = detectPageType();
    if (newPageType !== currentPageType) {
      currentPageType = newPageType;

      chrome.runtime.sendMessage({
        type: 'PAGE_TYPE_CHANGED',
        pageType: currentPageType,
        url: window.location.href
      });
    }
  });
}

/**
 * Add visual indicator that extension is active (for POC testing)
 */
function addVisualIndicator() {
  const indicator = document.createElement('div');
  indicator.id = 'fb-marketplace-poc-indicator';
  indicator.style.cssText = `
    position: fixed;
    top: 10px;
    right: 10px;
    background: #1877f2;
    color: white;
    padding: 10px 15px;
    border-radius: 5px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
    font-size: 12px;
    font-weight: 600;
    z-index: 999999;
    box-shadow: 0 2px 8px rgba(0,0,0,0.2);
  `;
  indicator.textContent = `FB Marketplace POC Active (${currentPageType})`;

  document.body.appendChild(indicator);

  // Remove after 3 seconds
  setTimeout(() => {
    indicator.remove();
  }, 3000);
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Add indicator for testing
if (isFacebookMarketplacePage()) {
  addVisualIndicator();
}

// Export for testing
window.__fbMarketplacePOC = {
  extractData: extractAllData,
  fillForm: fillMarketplaceForm,
  submitForm,
  getPageType: detectPageType
};

console.log('[Content Script] Script loaded');
