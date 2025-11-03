#!/bin/bash

# Simple script to create placeholder icons for testing
# Creates basic colored squares with text

# Colors for the icon (Facebook blue)
BG_COLOR="#1877F2"
TEXT_COLOR="white"

# Create icons directory if it doesn't exist
mkdir -p icons

# Check if ImageMagick is installed
if ! command -v convert &> /dev/null; then
    echo "ImageMagick not found. Creating simple placeholder files..."
    echo "You can create proper icons later."

    # Create empty placeholder files so extension loads
    touch icons/icon16.png
    touch icons/icon48.png
    touch icons/icon128.png

    echo "✅ Placeholder icon files created"
    echo "⚠️  Extension will load but icons won't display properly"
    echo "💡 Install ImageMagick or create icons manually for better appearance"
    exit 0
fi

# Create icons with ImageMagick
echo "Creating placeholder icons..."

# 16x16 icon
convert -size 16x16 xc:"$BG_COLOR" \
    -gravity center \
    -pointsize 10 \
    -fill "$TEXT_COLOR" \
    -annotate +0+0 "FB" \
    icons/icon16.png

# 48x48 icon
convert -size 48x48 xc:"$BG_COLOR" \
    -gravity center \
    -pointsize 24 \
    -fill "$TEXT_COLOR" \
    -annotate +0+0 "FB" \
    icons/icon48.png

# 128x128 icon
convert -size 128x128 xc:"$BG_COLOR" \
    -gravity center \
    -pointsize 64 \
    -fill "$TEXT_COLOR" \
    -annotate +0+0 "FB" \
    icons/icon128.png

echo "✅ Icons created successfully!"
echo "📁 Location: icons/"
ls -lh icons/

echo ""
echo "You can replace these with better icons later."
