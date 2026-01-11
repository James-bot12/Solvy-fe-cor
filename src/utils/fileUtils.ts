
export const sanitizeFileName = (fileName: string): string => {
  // Get file extension
  const lastDotIndex = fileName.lastIndexOf('.');
  const extension = lastDotIndex !== -1 ? fileName.substring(lastDotIndex) : '';
  const nameWithoutExtension = lastDotIndex !== -1 ? fileName.substring(0, lastDotIndex) : fileName;
  
  // Remove or replace problematic characters
  let sanitized = nameWithoutExtension
    // Replace Korean characters and other non-ASCII with underscore
    .replace(/[^\x00-\x7F]/g, '_')
    // Replace spaces with underscores
    .replace(/\s+/g, '_')
    // Replace special characters except underscore and dash
    .replace(/[^a-zA-Z0-9_-]/g, '_')
    // Remove multiple consecutive underscores
    .replace(/_{2,}/g, '_')
    // Remove leading/trailing underscores
    .replace(/^_+|_+$/g, '')
    // Ensure it's not empty
    || 'file';
  
  // Limit length to avoid very long filenames
  if (sanitized.length > 50) {
    sanitized = sanitized.substring(0, 50);
  }
  
  return sanitized + extension;
};

export const generateUniqueFileName = (originalFileName: string): string => {
  const timestamp = Date.now();
  const sanitizedName = sanitizeFileName(originalFileName);
  return `${timestamp}_${sanitizedName}`;
};
