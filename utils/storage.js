/**
 * Storage Utility
 * Handles file storage, retrieval, and cloud upload preparation
 */

class StorageManager {
  /**
   * Save recording to local storage
   */
  async saveRecording(blob, metadata = {}) {
    try {
      // Convert blob to base64 for chrome.storage
      const base64 = await this.blobToBase64(blob);

      await chrome.storage.local.set({
        recordingBlob: base64,
        recordingMetadata: {
          ...metadata,
          timestamp: Date.now(),
          size: blob.size,
          type: blob.type
        }
      });

      return true;
    } catch (error) {
      console.error('Error saving recording:', error);
      return false;
    }
  }

  /**
   * Load recording from local storage
   */
  async loadRecording() {
    try {
      const result = await chrome.storage.local.get(['recordingBlob', 'recordingMetadata']);

      if (result.recordingBlob) {
        const blob = await this.base64ToBlob(result.recordingBlob);
        return {
          blob,
          metadata: result.recordingMetadata
        };
      }

      return null;
    } catch (error) {
      console.error('Error loading recording:', error);
      return null;
    }
  }

  /**
   * Clear stored recording
   */
  async clearRecording() {
    try {
      await chrome.storage.local.remove(['recordingBlob', 'recordingMetadata']);
      return true;
    } catch (error) {
      console.error('Error clearing recording:', error);
      return false;
    }
  }

  /**
   * Download file to user's computer
   */
  async downloadFile(blob, filename) {
    const url = URL.createObjectURL(blob);

    try {
      await chrome.downloads.download({
        url: url,
        filename: filename,
        saveAs: true
      });

      // Clean up object URL after a delay
      setTimeout(() => URL.revokeObjectURL(url), 1000);

      return true;
    } catch (error) {
      console.error('Error downloading file:', error);

      // Fallback to direct download
      const a = document.createElement('a');
      a.href = url;
      a.download = filename;
      a.click();
      URL.revokeObjectURL(url);

      return true;
    }
  }

  /**
   * Prepare file for cloud upload
   * Returns file data ready for upload to a cloud service
   */
  async prepareForCloudUpload(blob, filename) {
    const formData = new FormData();
    formData.append('file', blob, filename);

    return {
      formData,
      blob,
      filename,
      size: blob.size,
      type: blob.type,
      metadata: {
        originalFilename: filename,
        uploadedAt: Date.now(),
        size: blob.size,
        mimeType: blob.type
      }
    };
  }

  /**
   * Generate presigned upload URL (mock)
   * In production, this would call your backend to get a presigned S3 URL
   */
  async getPresignedUploadUrl(filename, fileType) {
    // Mock implementation
    // In production, call your backend API:
    // const response = await fetch('https://your-api.com/upload-url', {
    //   method: 'POST',
    //   body: JSON.stringify({ filename, fileType })
    // });
    // return response.json();

    return {
      url: 'https://example.com/upload',
      fields: {},
      expiresIn: 3600
    };
  }

  /**
   * Upload to cloud using presigned URL
   */
  async uploadToCloud(blob, presignedData) {
    const formData = new FormData();

    // Add presigned fields
    Object.entries(presignedData.fields || {}).forEach(([key, value]) => {
      formData.append(key, value);
    });

    // Add file
    formData.append('file', blob);

    try {
      const response = await fetch(presignedData.url, {
        method: 'POST',
        body: formData
      });

      return response.ok;
    } catch (error) {
      console.error('Error uploading to cloud:', error);
      return false;
    }
  }

  /**
   * Convert Blob to Base64
   */
  blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  /**
   * Convert Base64 to Blob
   */
  async base64ToBlob(base64) {
    const response = await fetch(base64);
    return response.blob();
  }

  /**
   * Get storage usage information
   */
  async getStorageInfo() {
    const bytes = await chrome.storage.local.getBytesInUse();
    const quota = chrome.storage.local.QUOTA_BYTES;

    return {
      used: bytes,
      total: quota,
      available: quota - bytes,
      usedPercent: (bytes / quota) * 100
    };
  }
}

// Make available globally
if (typeof window !== 'undefined') {
  window.StorageManager = StorageManager;
}
