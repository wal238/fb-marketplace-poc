/**
 * Facebook Marketplace Image Handler
 *
 * Handles downloading images from FB CDN and converting them to File objects
 * for programmatic upload. Reusable with Kijiji extension's image pipeline.
 *
 * Pipeline: FB CDN URL → fetch() → ArrayBuffer → Blob → File → DataTransfer → input.files
 */

/**
 * Download image from URL and convert to File object
 * @param {string} imageUrl - Image URL (FB CDN)
 * @param {string} filename - Desired filename
 * @returns {Promise<File>} File object ready for upload
 */
export async function downloadImageAsFile(imageUrl, filename = null) {
  console.log('[Image Handler] Downloading image:', imageUrl);

  try {
    // Fetch the image
    const response = await fetch(imageUrl, {
      mode: 'cors',
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch image: ${response.status} ${response.statusText}`);
    }

    // Get ArrayBuffer
    const arrayBuffer = await response.arrayBuffer();

    // Determine MIME type from response or URL
    const contentType = response.headers.get('content-type') || 'image/jpeg';

    // Create Blob
    const blob = new Blob([arrayBuffer], { type: contentType });

    // Generate filename if not provided
    if (!filename) {
      const extension = contentType.split('/')[1] || 'jpg';
      filename = `fb_image_${Date.now()}.${extension}`;
    }

    // Convert to File
    const file = new File([blob], filename, {
      type: contentType,
      lastModified: Date.now()
    });

    console.log('[Image Handler] Successfully created File:', {
      name: file.name,
      size: file.size,
      type: file.type
    });

    return file;

  } catch (error) {
    console.error('[Image Handler] Error downloading image:', error);
    throw error;
  }
}

/**
 * Download multiple images in parallel
 * @param {string[]} imageUrls - Array of image URLs
 * @returns {Promise<File[]>} Array of File objects
 */
export async function downloadMultipleImages(imageUrls) {
  console.log(`[Image Handler] Downloading ${imageUrls.length} images...`);

  const downloadPromises = imageUrls.map((url, index) => {
    const filename = `fb_image_${index + 1}_${Date.now()}.jpg`;
    return downloadImageAsFile(url, filename);
  });

  try {
    const files = await Promise.all(downloadPromises);
    console.log(`[Image Handler] Successfully downloaded ${files.length} images`);
    return files;
  } catch (error) {
    console.error('[Image Handler] Error downloading multiple images:', error);
    throw error;
  }
}

/**
 * Upload File object to input element using DataTransfer API
 * This is the key technique used in Kijiji extension
 * @param {HTMLInputElement} inputElement - File input element
 * @param {File[]} files - Array of File objects to upload
 */
export async function uploadFilesToInput(inputElement, files) {
  console.log('[Image Handler] Uploading files to input:', files.length);

  try {
    // Create DataTransfer object
    const dataTransfer = new DataTransfer();

    // Add all files
    for (const file of files) {
      dataTransfer.items.add(file);
    }

    // Assign to input element
    inputElement.files = dataTransfer.files;

    // Trigger change event to notify React/FB of the change
    const changeEvent = new Event('change', { bubbles: true });
    inputElement.dispatchEvent(changeEvent);

    // Also trigger input event for good measure
    const inputEvent = new Event('input', { bubbles: true });
    inputElement.dispatchEvent(inputEvent);

    console.log('[Image Handler] Files uploaded successfully');

  } catch (error) {
    console.error('[Image Handler] Error uploading files to input:', error);
    throw error;
  }
}

/**
 * Download images from URLs and upload to input element
 * Complete pipeline for reposting images
 * @param {string[]} imageUrls - Array of image URLs from FB CDN
 * @param {HTMLInputElement} inputElement - Target file input
 * @returns {Promise<number>} Number of images uploaded
 */
export async function downloadAndUploadImages(imageUrls, inputElement) {
  console.log('[Image Handler] Starting download and upload pipeline...');

  try {
    // Step 1: Download all images
    const files = await downloadMultipleImages(imageUrls);

    // Step 2: Upload to input
    await uploadFilesToInput(inputElement, files);

    // Step 3: Wait for preview to load (FB might take time to process)
    await waitForImagePreviews(files.length);

    console.log(`[Image Handler] Pipeline complete: ${files.length} images processed`);
    return files.length;

  } catch (error) {
    console.error('[Image Handler] Pipeline error:', error);
    throw error;
  }
}

/**
 * Wait for image previews to appear (indicates successful upload)
 * @param {number} expectedCount - Expected number of images
 * @param {number} timeout - Max wait time in ms
 */
async function waitForImagePreviews(expectedCount, timeout = 10000) {
  const startTime = Date.now();

  while (Date.now() - startTime < timeout) {
    const previews = document.querySelectorAll('img[data-visualcompletion="media-vc-image"]');

    if (previews.length >= expectedCount) {
      console.log('[Image Handler] Image previews loaded');
      return;
    }

    await new Promise(resolve => setTimeout(resolve, 500));
  }

  console.warn('[Image Handler] Image previews did not fully load in time');
}

/**
 * Validate image before processing
 * @param {string} imageUrl - Image URL to validate
 * @returns {Promise<boolean>} Whether image is valid
 */
export async function validateImage(imageUrl) {
  return new Promise((resolve) => {
    const img = new Image();

    img.onload = () => {
      // Check dimensions
      const isValidSize = img.width >= 200 && img.height >= 200;
      const isReasonableSize = img.width <= 10000 && img.height <= 10000;

      resolve(isValidSize && isReasonableSize);
    };

    img.onerror = () => {
      resolve(false);
    };

    img.src = imageUrl;
  });
}

/**
 * Filter and validate image URLs before processing
 * @param {string[]} imageUrls - Array of image URLs
 * @returns {Promise<string[]>} Validated image URLs
 */
export async function filterValidImages(imageUrls) {
  console.log(`[Image Handler] Validating ${imageUrls.length} images...`);

  const validationPromises = imageUrls.map(async (url) => {
    const isValid = await validateImage(url);
    return isValid ? url : null;
  });

  const results = await Promise.all(validationPromises);
  const validUrls = results.filter(url => url !== null);

  console.log(`[Image Handler] ${validUrls.length} valid images found`);
  return validUrls;
}

/**
 * Resize image if needed (maintain aspect ratio)
 * @param {File} file - Original image file
 * @param {number} maxWidth - Maximum width
 * @param {number} maxHeight - Maximum height
 * @returns {Promise<File>} Resized image file
 */
export async function resizeImage(file, maxWidth = 2048, maxHeight = 2048) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    img.onload = () => {
      let { width, height } = img;

      // Calculate new dimensions
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height);
        width = Math.floor(width * ratio);
        height = Math.floor(height * ratio);
      }

      canvas.width = width;
      canvas.height = height;

      // Draw resized image
      ctx.drawImage(img, 0, 0, width, height);

      // Convert to blob
      canvas.toBlob((blob) => {
        const resizedFile = new File([blob], file.name, {
          type: file.type,
          lastModified: Date.now()
        });
        resolve(resizedFile);
      }, file.type, 0.9); // 90% quality
    };

    img.onerror = reject;

    img.src = URL.createObjectURL(file);
  });
}

/**
 * Get optimal image quality URL from FB CDN
 * @param {string} url - Original FB CDN URL
 * @returns {string} Optimized URL
 */
export function getOptimalImageUrl(url) {
  try {
    const urlObj = new URL(url);

    // Remove restrictive parameters
    urlObj.searchParams.delete('w');
    urlObj.searchParams.delete('h');
    urlObj.searchParams.delete('stp');

    // Request high quality
    urlObj.searchParams.set('stp', 'dst-jpg_s2048x2048');
    urlObj.searchParams.set('_nc_cat', '111'); // High priority

    return urlObj.toString();
  } catch (error) {
    console.error('[Image Handler] Error optimizing URL:', error);
    return url;
  }
}
