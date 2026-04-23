/**
 * Cloudinary Configuration
 *
 * SETUP INSTRUCTIONS:
 * 1. Go to https://cloudinary.com and create a free account
 * 2. From the Dashboard, copy your "Cloud Name"
 * 3. Go to Settings → Upload → Add upload preset
 * 4. Set preset name: barangay_photos
 * 5. Set Signing Mode: Unsigned
 * 6. Set Folder: resident-photos
 * 7. Click Save
 * 8. Open your .env file and set:
 *      VITE_CLOUDINARY_CLOUD_NAME=your_cloud_name
 *      VITE_CLOUDINARY_UPLOAD_PRESET=barangay_photos
 */

const CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
const UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;

// Max allowed file size: 2MB
const MAX_FILE_SIZE_MB = 2;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;

/**
 * Validates an image file before upload.
 * @param {File} file
 * @returns {{ valid: boolean, error?: string }}
 */
export function validateImage(file) {
  const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
  if (!allowedTypes.includes(file.type)) {
    return { valid: false, error: 'Only JPG, PNG, and WebP images are allowed.' };
  }
  if (file.size > MAX_FILE_SIZE_BYTES) {
    return { valid: false, error: `File size must be under ${MAX_FILE_SIZE_MB}MB.` };
  }
  return { valid: true };
}

/**
 * Uploads an image file to Cloudinary.
 * @param {File} file - The image file to upload
 * @param {function} onProgress - Optional callback: (percent: number) => void
 * @returns {Promise<string>} - Resolves with the Cloudinary secure_url
 */
export async function uploadImage(file, onProgress) {
  if (!CLOUD_NAME || CLOUD_NAME === 'your_cloud_name') {
    throw new Error('Cloudinary Cloud Name is not configured. Please update your .env file.');
  }
  if (!UPLOAD_PRESET) {
    throw new Error('Cloudinary Upload Preset is not configured. Please update your .env file.');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'resident-photos');

  // Use XMLHttpRequest for upload progress tracking
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.addEventListener('progress', (event) => {
      if (event.lengthComputable && onProgress) {
        const percent = Math.round((event.loaded / event.total) * 100);
        onProgress(percent);
      }
    });

    xhr.addEventListener('load', () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        try {
          const data = JSON.parse(xhr.responseText);
          resolve(data.secure_url);
        } catch {
          reject(new Error('Invalid response from Cloudinary.'));
        }
      } else {
        reject(new Error(`Upload failed with status ${xhr.status}.`));
      }
    });

    xhr.addEventListener('error', () => {
      reject(new Error('Network error during upload. Please check your connection.'));
    });

    xhr.open('POST', `https://api.cloudinary.com/v1_1/${CLOUD_NAME}/image/upload`);
    xhr.send(formData);
  });
}

export { CLOUD_NAME, UPLOAD_PRESET };
