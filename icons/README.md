# Extension Icons

## Required Icons

Place the following icon files in this directory:

- `icon16.png` (16x16 pixels)
- `icon48.png` (48x48 pixels)
- `icon128.png` (128x128 pixels)

## Design Guidelines

### Icon Design
- Use Facebook blue (#1877F2) as primary color
- Include marketplace/shopping cart symbol
- Keep design simple and recognizable
- Ensure good visibility on light and dark backgrounds

### Creating Icons

You can create icons using:
1. **Figma/Sketch**: Design at 128x128, export to PNG
2. **Online tools**: Use icon generators
3. **Image editor**: Photoshop, GIMP, etc.

### Quick Solution

For POC testing, you can:
1. Use a simple colored square
2. Add text "FB" or "M" (for Marketplace)
3. Export at required sizes

### Example Design

```
+------------------+
|                  |
|   [Cart Icon]    |
|                  |
|       FB         |
|                  |
+------------------+
```

### Temporary Placeholder

Until you create proper icons, the extension will work but may show:
- Default Chrome extension icon
- Or no icon

This doesn't affect functionality, only appearance.

## Tools for Icon Creation

- [Figma](https://figma.com) - Free design tool
- [Canva](https://canva.com) - Simple icon creator
- [Favicon.io](https://favicon.io) - Quick icon generator
- [IconScout](https://iconscout.com) - Icon templates

## Adding Icons

1. Create/download icons
2. Place in this directory
3. Ensure filenames match manifest.json:
   - icon16.png
   - icon48.png
   - icon128.png
4. Rebuild extension: `npm run build`
5. Reload in Chrome
