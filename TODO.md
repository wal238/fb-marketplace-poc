# TODO List - Facebook Marketplace POC

## Phase 1: Initial Testing & Validation

### Critical (Must Do First)
- [ ] Create extension icons (icon16.png, icon48.png, icon128.png)
- [ ] Test on real Facebook Marketplace listing page
- [ ] Validate selectors work on current FB DOM structure
- [ ] Test data extraction on 3-5 different listings
- [ ] Test form filling on create page
- [ ] Verify image upload pipeline works

### Selector Refinement
- [ ] Document actual FB DOM structure (screenshot + HTML)
- [ ] Update selectors in `fbSelectors.js` based on real FB pages
- [ ] Add more fallback selectors for each field
- [ ] Test selectors across different listing categories
- [ ] Handle mobile vs desktop view differences (if applicable)

### Data Extraction
- [ ] Test React props extraction method
- [ ] Implement fallback to GraphQL cache if available
- [ ] Handle listings with missing fields gracefully
- [ ] Test with different price formats ($100, $1,000, Free)
- [ ] Verify image URL optimization works
- [ ] Test location extraction with various formats

## Phase 2: Form Automation Improvements

### Form Filling
- [ ] Test category selection modal navigation
- [ ] Implement location autocomplete handling
- [ ] Test image upload with 1, 5, and 10 images
- [ ] Verify React events trigger properly
- [ ] Test contenteditable description field handling
- [ ] Add form validation before submission

### Anti-Detection
- [ ] Test delay randomization feels natural
- [ ] Verify typing simulation looks human-like
- [ ] Check for any FB bot detection warnings
- [ ] Test with different delay ranges
- [ ] Add mouse movement simulation (optional)

## Phase 3: Cross-Posting Features

### User Input Form
- [ ] Create React component for FB-specific fields form
- [ ] Add category selector with search
- [ ] Add location autocomplete input
- [ ] Add delivery options checkboxes
- [ ] Implement form validation
- [ ] Show preview before posting

### Platform Mapping
- [ ] Complete Kijiji → FB category mappings
- [ ] Test category mapping accuracy
- [ ] Handle unmappable categories gracefully
- [ ] Implement field validation rules
- [ ] Add price format conversion
- [ ] Test with real Kijiji ad data

## Phase 4: Error Handling & Reliability

### Error Handling
- [ ] Add try-catch blocks around all async operations
- [ ] Implement retry logic for failed extractions
- [ ] Show user-friendly error messages
- [ ] Log errors to console with context
- [ ] Handle network failures gracefully
- [ ] Add timeout handling for slow loads

### Edge Cases
- [ ] Test with listings having special characters
- [ ] Test with very long descriptions (>5000 chars)
- [ ] Test with 0 images (edge case)
- [ ] Test with international characters
- [ ] Test with different currencies
- [ ] Handle already-sold listings

## Phase 5: UI/UX Improvements

### Popup Interface
- [ ] Add loading states for all actions
- [ ] Show progress indicators during form fill
- [ ] Add success/error notifications
- [ ] Improve data preview formatting
- [ ] Add "Clear Data" button
- [ ] Show extraction timestamp

### User Experience
- [ ] Add tooltips for buttons
- [ ] Show helpful hints for first-time users
- [ ] Add "What's this?" explanations
- [ ] Implement undo for accidental actions
- [ ] Add keyboard shortcuts (optional)

## Phase 6: Testing & QA

### Functional Testing
- [ ] Test extraction on 10+ different listings
- [ ] Test repost workflow end-to-end 5 times
- [ ] Test different FB account types (personal, business)
- [ ] Test in different browsers (Chrome, Edge, Brave)
- [ ] Test with slow network connection
- [ ] Test with ad blockers enabled

### Category-Specific Testing
- [ ] Test vehicle listings (requires VIN, make, model)
- [ ] Test rental property listings
- [ ] Test electronics listings
- [ ] Test clothing listings
- [ ] Test free items
- [ ] Test services/gigs (if applicable)

### Stress Testing
- [ ] Extract data from 20 listings in succession
- [ ] Fill 5 forms in succession (with delays)
- [ ] Test with 10 images upload
- [ ] Test with maximum description length

## Phase 7: Documentation

### Code Documentation
- [ ] Add JSDoc comments to all functions
- [ ] Document selector update process
- [ ] Create troubleshooting guide
- [ ] Document known limitations
- [ ] Add inline comments for complex logic

### User Documentation
- [ ] Create video walkthrough of extraction
- [ ] Create video walkthrough of repost
- [ ] Write FAQ section
- [ ] Document Facebook-specific requirements
- [ ] Create troubleshooting checklist

## Phase 8: Integration Preparation

### Code Refactoring
- [ ] Extract shared image handling code
- [ ] Create platform adapter interface
- [ ] Move anti-detection utils to shared folder
- [ ] Standardize error handling patterns
- [ ] Add unit tests for critical functions

### Backend Preparation
- [ ] Design database schema for FB listings
- [ ] Create API endpoints spec
- [ ] Plan authentication flow
- [ ] Design cross-post tracking
- [ ] Plan analytics/metrics collection

## Phase 9: Advanced Features (Optional)

### Enhanced Automation
- [ ] Auto-retry on specific errors
- [ ] Batch processing (queue multiple listings)
- [ ] Schedule posts for later
- [ ] Auto-renew listings (if FB allows)
- [ ] Duplicate detection

### Analytics
- [ ] Track extraction success rate
- [ ] Track form fill success rate
- [ ] Monitor selector failures
- [ ] Track average processing time
- [ ] User behavior analytics

## Known Issues to Fix

### High Priority
- [ ] Selectors need validation on real FB pages
- [ ] Image URL optimization needs testing
- [ ] React event triggering needs verification
- [ ] Location autocomplete flow needs testing

### Medium Priority
- [ ] Category mapping incomplete
- [ ] Error messages too technical
- [ ] No retry logic implemented
- [ ] Missing loading states in UI

### Low Priority
- [ ] No keyboard shortcuts
- [ ] No dark mode for popup
- [ ] Icons not created yet
- [ ] No analytics implemented

## Research Needed

- [ ] How does FB detect bots? (Research their techniques)
- [ ] What triggers rate limiting?
- [ ] Are there API alternatives to scraping?
- [ ] How often do FB's selectors change?
- [ ] What's FB's policy on automation tools?

## Questions to Answer

1. **Selector Stability**: How often will we need to update selectors?
2. **Rate Limiting**: What's the safe posting frequency?
3. **Account Safety**: Any risk of account restrictions?
4. **Image Quality**: Does FB compress re-uploaded images?
5. **Category Completeness**: Have we mapped all categories?

## Future Enhancements (Post-POC)

- [ ] Support for Facebook Shops (if different)
- [ ] Support for Facebook Marketplace for Business
- [ ] Integration with other platforms (Craigslist, OfferUp)
- [ ] Mobile app version
- [ ] Browser extension for Firefox/Safari
- [ ] API for programmatic access

## Completion Criteria

POC is considered successful when:
- ✅ Can extract data from 90%+ of FB listings
- ✅ Can successfully repost ads 90%+ of the time
- ✅ Images upload correctly 90%+ of the time
- ✅ No critical errors in normal use
- ✅ Anti-detection measures work (no FB warnings)
- ✅ User can complete repost workflow without technical knowledge
- ✅ Code is clean and documented enough for integration

## Next Immediate Steps (Priority Order)

1. **Create icons** (needed for proper extension appearance)
2. **Test on real FB** (validate all assumptions)
3. **Update selectors** (fix any broken ones)
4. **Test image pipeline** (most complex part)
5. **Document findings** (what works, what doesn't)
6. **Fix critical bugs** (blocking issues)
7. **Test repost workflow** (end-to-end)
8. **Prepare for integration** (clean up code)

---

## Notes

- Keep this TODO updated as you work
- Mark items with date when completed
- Add new items as you discover them
- Prioritize based on blocking issues
- Focus on POC goals first, enhancements later

## Tracking

**Started**: [DATE]
**Target Completion**: [DATE]
**Actual Completion**: [DATE]

**Total Items**: TBD
**Completed**: 0
**In Progress**: TBD
**Blocked**: 0
