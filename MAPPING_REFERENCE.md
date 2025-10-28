# Platform Mapping Reference

## Overview

This document provides detailed field mappings between Kijiji and Facebook Marketplace to facilitate cross-posting.

---

## Field Mapping Table

| Field | Kijiji | Facebook Marketplace | Mapping Notes |
|-------|--------|---------------------|---------------|
| **Title** | Max unlimited | Max 100 chars | Truncate if needed |
| **Price** | Text with $ | Numeric only | Remove $, commas |
| **Description** | Max 5,000 chars | Max 10,000 chars | Direct copy |
| **Images** | Max 10 | Max 10 | Download & re-upload |
| **Location** | Free text | City, State | Need formatting |
| **Condition** | Various | 4 options | See condition mapping |
| **Category** | Kijiji categories | FB categories | See category mapping |
| **Delivery** | Not applicable | Required | Need user input |

---

## Condition Mapping

### Kijiji → Facebook

| Kijiji Condition | Facebook Condition |
|------------------|-------------------|
| New | New |
| Like New | Used - Like New |
| Excellent | Used - Like New |
| Good | Used - Good |
| Fair | Used - Fair |
| Used (generic) | Used - Good |
| For parts | Used - Fair |

### Facebook Options

Facebook has exactly 4 condition options:
1. **New** - Brand new, never used
2. **Used - Like New** - Like new, minimal signs of wear
3. **Used - Good** - Normal wear and tear, fully functional
4. **Used - Fair** - Heavy wear, may have cosmetic issues

---

## Category Mapping

### Vehicles

| Kijiji Category | Facebook Category | Notes |
|-----------------|------------------|-------|
| Cars & Trucks | Vehicles > Cars & Trucks | Requires: year, make, model |
| Motorcycles | Vehicles > Motorcycles | Requires: year, make, model |
| ATVs, Snowmobiles | Vehicles > Powersports | Requires: year, make |
| Boats, Watercraft | Vehicles > Boats | Requires: year, make |
| RVs, Campers & Trailers | Vehicles > RVs & Campers | Requires: year, make |

**Required Fields for Vehicles**:
- Year
- Make
- Model (for cars/motorcycles)
- Mileage/Hours
- VIN (optional but recommended)

### Real Estate & Rentals

| Kijiji Category | Facebook Category | Notes |
|-----------------|------------------|-------|
| Apartments & Condos for Rent | Property Rentals > Apartments & Condos | Requires: bedrooms, bathrooms |
| Houses for Rent | Property Rentals > Houses | Requires: bedrooms, bathrooms |
| Room Rentals & Roommates | Property Rentals > Rooms | Requires: price, availability |
| Storage & Parking | Property Rentals > Storage & Parking | Direct mapping |
| Short Term Rentals | Property Rentals > Vacation Rentals | Requires: dates available |

**Note**: FB Marketplace focuses on rentals, not sales for real estate.

### Home & Garden

| Kijiji Category | Facebook Category |
|-----------------|------------------|
| Furniture | Home & Garden > Furniture |
| Appliances | Home & Garden > Appliances |
| Indoor Lighting & Fans | Home & Garden > Home Decor |
| Outdoor & Patio | Home & Garden > Outdoor & Garden |
| Tools | Home & Garden > Tools |
| Building Materials | Home & Garden > Tools |
| Decor, Rugs & Mirrors | Home & Garden > Home Decor |

### Electronics

| Kijiji Category | Facebook Category |
|-----------------|------------------|
| Computers, Laptops | Electronics > Computers & Laptops |
| Computer Accessories | Electronics > Computers & Laptops |
| iPods & MP3 Players | Electronics > Audio & Stereo |
| Cell Phones | Electronics > Cell Phones |
| Tablets | Electronics > Tablets |
| Video Games & Consoles | Electronics > Video Games & Consoles |
| TVs, TV Accessories | Electronics > TVs & Video |
| Cameras, Camcorders | Electronics > Cameras & Photography |

### Clothing & Accessories

| Kijiji Category | Facebook Category |
|-----------------|------------------|
| Men's Clothing | Clothing & Accessories > Men's Clothing |
| Women's Clothing | Clothing & Accessories > Women's Clothing |
| Kids Clothing | Clothing & Accessories > Kids Clothing |
| Men's Shoes | Clothing & Accessories > Shoes |
| Women's Shoes | Clothing & Accessories > Shoes |
| Women's Bags & Wallets | Clothing & Accessories > Accessories |
| Jewelry & Watches | Clothing & Accessories > Jewelry & Watches |

### Sports & Recreation

| Kijiji Category | Facebook Category |
|-----------------|------------------|
| Exercise Equipment | Sports & Recreation > Exercise Equipment |
| Bikes | Sports & Recreation > Bikes |
| Hockey | Sports & Recreation > Sports Equipment |
| Golf | Sports & Recreation > Golf |
| Camping, Hiking & Outdoor | Sports & Recreation > Camping & Outdoors |
| Skis, Snowboards | Sports & Recreation > Sports Equipment |

### Hobbies & Crafts

| Kijiji Category | Facebook Category |
|-----------------|------------------|
| Arts & Crafts | Hobbies & Crafts > Arts & Crafts |
| Collectibles | Hobbies & Crafts > Collectibles |
| Musical Instruments | Hobbies & Crafts > Musical Instruments |
| Books, Magazines | Hobbies & Crafts > Books & Magazines |
| CDs, DVDs, Blu-Ray | Hobbies & Crafts > Music, Movies & Games |

### Pet Supplies

| Kijiji Category | Facebook Category |
|-----------------|------------------|
| Dogs & Puppies | Pet Supplies > Dog Supplies |
| Cats & Kittens | Pet Supplies > Cat Supplies |
| Fish | Pet Supplies > Fish & Aquarium |
| Birds | Pet Supplies > Bird Supplies |
| Other Pets | Pet Supplies > Other Pet Supplies |

**Note**: FB doesn't allow live animal sales, only pet supplies.

### Baby & Kids

| Kijiji Category | Facebook Category |
|-----------------|------------------|
| Baby Items | Baby & Kids > Baby Gear |
| Toys & Games | Baby & Kids > Toys & Games |
| Clothing | Baby & Kids > Baby & Kids Clothing |
| Baby Strollers, Carriers | Baby & Kids > Baby Gear |

---

## Location Formatting

### Kijiji Format
- Various formats: "Toronto", "Toronto, ON", "Downtown Toronto"
- May include neighborhoods
- Free text

### Facebook Format
- Required: "City, State/Province" (e.g., "Toronto, ON")
- Uses Google Places autocomplete
- Must select from dropdown (no free text)

### Conversion Examples

| Kijiji Location | Facebook Location |
|----------------|-------------------|
| Toronto | Toronto, ON |
| Downtown Toronto | Toronto, ON |
| North York, Toronto | Toronto, ON |
| Vancouver | Vancouver, BC |
| New York City | New York, NY |
| Los Angeles | Los Angeles, CA |

### Implementation

```javascript
function convertLocation(kijijiLocation) {
  // Extract city and province/state
  const parts = kijijiLocation.split(',');
  const city = parts[0].trim();

  // Look up province/state code
  const provinceMap = {
    'Ontario': 'ON',
    'British Columbia': 'BC',
    'Alberta': 'AB',
    'Quebec': 'QC',
    // ... etc
  };

  // If already in correct format, return as-is
  if (kijijiLocation.match(/^[A-Za-z\s]+,\s*[A-Z]{2}$/)) {
    return kijijiLocation;
  }

  // Otherwise, may need user input
  return null; // Trigger user input form
}
```

---

## Price Formatting

### Kijiji Format
- "$100"
- "$1,000"
- "$100.00"
- "Please Contact"
- "Free"

### Facebook Format
- Numeric only: "100"
- Can be "0" for free items
- No currency symbol
- No commas
- Decimals allowed

### Conversion Examples

| Kijiji Price | Facebook Price | Notes |
|-------------|---------------|-------|
| $100 | 100 | Remove $ |
| $1,000 | 1000 | Remove $ and comma |
| $100.50 | 100.50 | Keep decimal |
| Free | 0 | Convert to 0 |
| Please Contact | NULL | Requires user input |

### Implementation

```javascript
function convertPrice(kijijiPrice) {
  // Handle "Free"
  if (kijijiPrice.toLowerCase().includes('free')) {
    return '0';
  }

  // Handle "Please Contact"
  if (kijijiPrice.toLowerCase().includes('contact')) {
    return null; // Requires user input
  }

  // Remove currency symbols and commas
  const numeric = kijijiPrice.replace(/[$,]/g, '');

  // Parse as float
  const price = parseFloat(numeric);

  if (isNaN(price)) {
    return null; // Invalid, requires user input
  }

  return price.toString();
}
```

---

## Image Handling

### Kijiji Images
- Hosted on Kijiji CDN
- URL pattern: `https://i.ebayimg.com/...`
- Various sizes available
- Usually JPEG format

### Facebook Images
- Must be uploaded as files
- Hosted on FB CDN after upload
- Compressed by Facebook
- Accepted formats: JPEG, PNG, GIF

### Conversion Process

```javascript
async function convertImages(kijijiImageUrls) {
  const convertedImages = [];

  for (const url of kijijiImageUrls) {
    // 1. Download from Kijiji
    const response = await fetch(url);
    const blob = await response.blob();

    // 2. Convert to File object
    const file = new File([blob], `image_${Date.now()}.jpg`, {
      type: 'image/jpeg',
      lastModified: Date.now()
    });

    convertedImages.push(file);
  }

  return convertedImages;
}
```

---

## Fields Requiring User Input (Kijiji → FB)

These fields cannot be auto-mapped and need user to provide:

### Always Required
1. **Delivery Options**
   - Local pickup (checkbox)
   - Shipping (checkbox)
   - At least one must be selected

### Sometimes Required
2. **Location** (if not in correct format)
   - Must be "City, State" format
   - Must select from autocomplete

3. **Category** (if auto-mapping fails)
   - Some Kijiji categories don't have FB equivalent
   - User must manually select

4. **Price** (if not numeric)
   - "Please Contact" listings need actual price
   - FB requires numeric value or 0

### Category-Specific
5. **Vehicle Details** (for vehicle listings)
   - Year
   - Make
   - Model
   - Mileage

6. **Property Details** (for rental listings)
   - Bedrooms
   - Bathrooms
   - Square footage (optional)

---

## Data Validation Rules

### Before Posting to Facebook

```javascript
function validateForFacebook(data) {
  const errors = [];

  // Title
  if (!data.title || data.title.length < 3) {
    errors.push('Title must be at least 3 characters');
  }
  if (data.title && data.title.length > 100) {
    errors.push('Title must be 100 characters or less');
  }

  // Price
  if (data.price === null || data.price === undefined) {
    errors.push('Price is required');
  }
  if (parseFloat(data.price) < 0) {
    errors.push('Price cannot be negative');
  }

  // Category
  if (!data.category) {
    errors.push('Category is required');
  }

  // Condition
  const validConditions = ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'];
  if (!validConditions.includes(data.condition)) {
    errors.push('Invalid condition');
  }

  // Description
  if (!data.description || data.description.length < 10) {
    errors.push('Description must be at least 10 characters');
  }

  // Location
  if (!data.location) {
    errors.push('Location is required');
  }
  if (!data.location.match(/^[A-Za-z\s]+,\s*[A-Z]{2}$/)) {
    errors.push('Location must be in "City, ST" format');
  }

  // Images
  if (!data.images || data.images.length === 0) {
    errors.push('At least one image is required');
  }
  if (data.images && data.images.length > 10) {
    errors.push('Maximum 10 images allowed');
  }

  // Delivery options
  if (!data.localPickup && !data.shipping) {
    errors.push('At least one delivery option required');
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}
```

---

## Example: Complete Mapping Flow

### Input (Kijiji Data)
```json
{
  "title": "2018 Honda Civic - Excellent Condition",
  "price": "$15,000",
  "description": "Well maintained Honda Civic...",
  "category": "cars-trucks",
  "location": "Toronto",
  "condition": "excellent",
  "images": [
    "https://i.ebayimg.com/...jpg",
    "https://i.ebayimg.com/...jpg"
  ],
  "year": "2018",
  "make": "Honda",
  "model": "Civic"
}
```

### Output (Facebook Data)
```json
{
  "title": "2018 Honda Civic - Excellent Condition",
  "price": "15000",
  "description": "Well maintained Honda Civic...",
  "category": "Vehicles > Cars & Trucks",
  "location": "Toronto, ON",
  "condition": "Used - Like New",
  "images": [File, File],
  "localPickup": true,
  "shipping": false,
  "vehicleDetails": {
    "year": "2018",
    "make": "Honda",
    "model": "Civic"
  }
}
```

### Required User Input
```json
{
  "localPickup": "? (user must select)",
  "shipping": "? (user must select)",
  "location": "Toronto, ON (auto-converted, confirm with user)"
}
```

---

## Testing Mapping Accuracy

Use this checklist to verify mappings:

- [ ] Test 5 vehicle listings
- [ ] Test 5 furniture listings
- [ ] Test 5 electronics listings
- [ ] Test free items
- [ ] Test high-priced items ($10,000+)
- [ ] Test items with special characters
- [ ] Test items with long descriptions
- [ ] Test items with 1 image
- [ ] Test items with 10 images
- [ ] Test items with unclear categories

---

## Maintenance Notes

- **Category mappings** may change as FB adds/removes categories
- **Condition options** are relatively stable
- **Location format** is enforced by FB's autocomplete
- **Price format** is strictly numeric
- **Image limits** may change over time

Update this document when you discover:
- New categories on either platform
- Changed category names
- New required fields
- Different validation rules

---

## References

- Facebook Marketplace Category List: [Check FB manually]
- Kijiji Category List: [Your existing documentation]
- Location Format Standards: [Google Places API]
- Image Format Requirements: [FB Developer Docs]
