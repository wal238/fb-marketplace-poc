/**
 * Background Service Worker
 *
 * Handles:
 * - Communication between content script and popup
 * - State management
 * - Cross-tab messaging
 * - Navigation coordination
 */

// State management
const state = {
  extractedListings: new Map(), // tabId -> listing data
  activeTab: null,
  pageTypes: new Map() // tabId -> page type
};

/**
 * Initialize background script
 */
chrome.runtime.onInstalled.addListener(() => {
  console.log('[Background] FB Marketplace POC installed');
});

/**
 * Listen for messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('[Background] Received message:', message.type, 'from tab:', sender.tab?.id);

  switch (message.type) {
    case 'CONTENT_SCRIPT_READY':
      handleContentScriptReady(message, sender);
      break;

    case 'PAGE_TYPE_CHANGED':
      handlePageTypeChanged(message, sender);
      break;

    case 'SAVE_EXTRACTED_DATA':
      handleSaveExtractedData(message, sender);
      sendResponse({ success: true });
      break;

    case 'GET_EXTRACTED_DATA':
      handleGetExtractedData(message, sender, sendResponse);
      break;

    case 'GET_PAGE_TYPE':
      handleGetPageType(message, sender, sendResponse);
      break;

    case 'CLEAR_DATA':
      handleClearData(message, sender);
      sendResponse({ success: true });
      break;

    default:
      console.warn('[Background] Unknown message type:', message.type);
  }

  return false;
});

/**
 * Track active tab
 */
chrome.tabs.onActivated.addListener((activeInfo) => {
  state.activeTab = activeInfo.tabId;
  console.log('[Background] Active tab changed to:', activeInfo.tabId);
});

/**
 * Clean up when tab is closed
 */
chrome.tabs.onRemoved.addListener((tabId) => {
  console.log('[Background] Tab closed:', tabId);
  state.extractedListings.delete(tabId);
  state.pageTypes.delete(tabId);
});

// ============================================================================
// MESSAGE HANDLERS
// ============================================================================

/**
 * Handle content script ready notification
 */
function handleContentScriptReady(message, sender) {
  const tabId = sender.tab.id;

  console.log('[Background] Content script ready on tab:', tabId, 'page type:', message.pageType);

  // Store page type
  state.pageTypes.set(tabId, message.pageType);

  // Update badge based on page type
  updateBadge(tabId, message.pageType);
}

/**
 * Handle page type change
 */
function handlePageTypeChanged(message, sender) {
  const tabId = sender.tab.id;

  console.log('[Background] Page type changed on tab:', tabId, '->', message.pageType);

  // Update stored page type
  state.pageTypes.set(tabId, message.pageType);

  // Update badge
  updateBadge(tabId, message.pageType);
}

/**
 * Save extracted listing data
 */
function handleSaveExtractedData(message, sender) {
  const tabId = sender.tab.id;

  console.log('[Background] Saving extracted data for tab:', tabId);

  state.extractedListings.set(tabId, {
    data: message.data,
    extractedAt: Date.now(),
    url: sender.tab.url
  });
}

/**
 * Get extracted data for a tab
 */
function handleGetExtractedData(message, sender, sendResponse) {
  const tabId = message.tabId || sender.tab?.id;

  console.log('[Background] Getting extracted data for tab:', tabId);

  const stored = state.extractedListings.get(tabId);

  if (stored) {
    sendResponse({
      success: true,
      data: stored.data,
      extractedAt: stored.extractedAt
    });
  } else {
    sendResponse({
      success: false,
      error: 'No data found for this tab'
    });
  }
}

/**
 * Get page type for a tab
 */
function handleGetPageType(message, sender, sendResponse) {
  const tabId = message.tabId || sender.tab?.id;

  console.log('[Background] Getting page type for tab:', tabId);

  const pageType = state.pageTypes.get(tabId);

  sendResponse({
    success: true,
    pageType: pageType || 'unknown'
  });
}

/**
 * Clear stored data
 */
function handleClearData(message, sender) {
  const tabId = message.tabId || sender.tab?.id;

  console.log('[Background] Clearing data for tab:', tabId);

  if (message.all) {
    state.extractedListings.clear();
    state.pageTypes.clear();
  } else {
    state.extractedListings.delete(tabId);
  }
}

/**
 * Update extension badge based on page type
 */
function updateBadge(tabId, pageType) {
  let badgeText = '';
  let badgeColor = '#1877f2';

  switch (pageType) {
    case 'listing_view':
      badgeText = '📄';
      break;
    case 'create_listing':
      badgeText = '✏️';
      break;
    case 'marketplace_browse':
      badgeText = '🏪';
      break;
    default:
      badgeText = '';
  }

  chrome.action.setBadgeText({
    text: badgeText,
    tabId: tabId
  });

  chrome.action.setBadgeBackgroundColor({
    color: badgeColor,
    tabId: tabId
  });
}

// ============================================================================
// UTILITY FUNCTIONS
// ============================================================================

/**
 * Send message to content script in specific tab
 */
async function sendMessageToTab(tabId, message) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, message);
    return response;
  } catch (error) {
    console.error('[Background] Error sending message to tab:', tabId, error);
    throw error;
  }
}

/**
 * Get current active tab
 */
async function getCurrentTab() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  return tab;
}

/**
 * Check if tab has content script loaded
 */
async function isContentScriptLoaded(tabId) {
  try {
    const response = await chrome.tabs.sendMessage(tabId, { type: 'PING' });
    return response !== undefined;
  } catch {
    return false;
  }
}

/**
 * Navigate to Facebook Marketplace create page
 */
async function navigateToCreatePage(tabId) {
  console.log('[Background] Navigating to create page in tab:', tabId);

  await chrome.tabs.update(tabId, {
    url: 'https://www.facebook.com/marketplace/create'
  });
}

/**
 * Get all stored listings
 */
function getAllStoredListings() {
  const listings = [];

  state.extractedListings.forEach((value, tabId) => {
    listings.push({
      tabId,
      ...value
    });
  });

  return listings;
}

/**
 * Export state for debugging
 */
function getDebugState() {
  return {
    activeTab: state.activeTab,
    extractedListingsCount: state.extractedListings.size,
    pageTypesCount: state.pageTypes.size,
    listings: getAllStoredListings()
  };
}

// Export for debugging (accessible via chrome.runtime.getBackgroundPage())
globalThis.debugState = getDebugState;
globalThis.state = state;

console.log('[Background] Service worker initialized');
