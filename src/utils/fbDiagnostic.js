/**
 * Diagnostic Helper for Facebook Marketplace
 *
 * Run this in the console on /marketplace/you/selling to find the right selectors
 */

export function runDiagnostics() {
  console.log('=== FB Marketplace Diagnostic ===');
  console.log('URL:', window.location.href);
  console.log('');

  // Check if on correct page
  console.log('✓ Is Your Listings page?', window.location.href.includes('/marketplace/you/selling'));
  console.log('');

  // Find listing cards
  console.log('--- Finding Listing Cards ---');

  // Try different selectors
  const selectors = [
    'div[aria-label][role="button"]',
    'div[role="button"][aria-label]',
    'a[aria-label][role="link"]',
    '[aria-label*="Boost listing"]',
  ];

  selectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    console.log(`Selector: ${selector}`);
    console.log(`  Found: ${elements.length} elements`);
    if (elements.length > 0) {
      console.log(`  First aria-label: "${elements[0].getAttribute('aria-label')}"`);
    }
  });
  console.log('');

  // Find action buttons
  console.log('--- Finding Action Buttons ---');
  const actionSelectors = [
    '[aria-label*="Mark as sold"]',
    '[aria-label*="Boost listing"]',
    '[aria-label*="Share"]',
    'button[aria-label]',
    'div[role="button"][aria-label]',
  ];

  actionSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    console.log(`Selector: ${selector}`);
    console.log(`  Found: ${elements.length} elements`);
    if (elements.length > 0) {
      const firstLabel = elements[0].getAttribute('aria-label');
      console.log(`  First: "${firstLabel}"`);
      // Log parent structure
      const parent = elements[0].parentElement;
      console.log(`  Parent classes:`, parent.className.split(' ').slice(0, 5).join(' '));
    }
  });
  console.log('');

  // Analyze first listing structure
  console.log('--- Analyzing First Listing ---');
  const firstButton = document.querySelector('[aria-label*="Mark as sold"]') ||
                      document.querySelector('[aria-label*="Boost"]');

  if (firstButton) {
    console.log('Found action button:', firstButton.getAttribute('aria-label'));

    // Walk up the tree
    let current = firstButton;
    let level = 0;
    console.log('Parent structure:');
    while (current && level < 10) {
      const classes = current.className ? current.className.split(' ').slice(0, 3).join(' ') : 'no classes';
      const role = current.getAttribute('role') || 'no role';
      const ariaLabel = current.getAttribute('aria-label') || '';
      console.log(`  ${level}: <${current.tagName.toLowerCase()}> ${classes} [${role}] ${ariaLabel ? `"${ariaLabel}"` : ''}`);
      current = current.parentElement;
      level++;
    }
  } else {
    console.log('❌ No action button found!');
  }
  console.log('');

  // Find actions container
  console.log('--- Finding Actions Container ---');
  const containerSelectors = [
    '.x78zum5.x1a02dak.x18a7wqs.xkwlqfy',
    '.x78zum5.x1a02dak',
    'div[class*="x78zum5"]',
  ];

  containerSelectors.forEach(selector => {
    const elements = document.querySelectorAll(selector);
    console.log(`Selector: ${selector}`);
    console.log(`  Found: ${elements.length} containers`);
  });

  console.log('');
  console.log('=== End Diagnostic ===');
  console.log('Copy this output and we can update the selectors!');
}

// Auto-run diagnostic
if (window.location.href.includes('/marketplace/you/selling')) {
  console.log('FB Marketplace Diagnostic loaded. Run: runDiagnostics()');
  window.runDiagnostics = runDiagnostics;
}
