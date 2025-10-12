/**
 * Video Converter Utility
 * Converts video to GIF, WebP, and WebM formats
 */

class VideoConverter {
  constructor() {
    this.canvas = document.createElement('canvas');
    this.ctx = this.canvas.getContext('2d');
  }

  /**
   * Convert video to GIF
   */
  async toGIF(video, options = {}) {
    const {
      width = 640,
      height = 480,
      fps = 10,
      quality = 10,
      start = 0,
      end = video.duration,
      onProgress = () => {}
    } = options;

    this.canvas.width = width;
    this.canvas.height = height;

    // Initialize GIF encoder
    const gif = new GIF({
      workers: 2,
      quality: quality,
      width: width,
      height: height,
      workerScript: chrome.runtime.getURL('lib/gif.worker.js')
    });

    // Extract frames
    const duration = end - start;
    const frameCount = Math.floor(duration * fps);
    const frameDelay = 1000 / fps;

    video.pause();
    video.currentTime = start;

    for (let i = 0; i < frameCount; i++) {
      const time = start + (i / fps);
      await this.seekVideo(video, time);

      // Draw frame to canvas
      this.ctx.drawImage(video, 0, 0, width, height);

      // Add frame to GIF
      gif.addFrame(this.ctx, { copy: true, delay: frameDelay });

      onProgress(i / frameCount);
    }

    // Render GIF
    return new Promise((resolve, reject) => {
      gif.on('finished', (blob) => {
        onProgress(1);
        resolve(blob);
      });

      gif.on('progress', (progress) => {
        onProgress(progress);
      });

      gif.render();
    });
  }

  /**
   * Convert video to WebP (animated)
   */
  async toWebP(video, options = {}) {
    const {
      width = 640,
      height = 480,
      fps = 10,
      start = 0,
      end = video.duration,
      onProgress = () => {}
    } = options;

    this.canvas.width = width;
    this.canvas.height = height;

    // Extract frames
    const duration = end - start;
    const frameCount = Math.floor(duration * fps);
    const frames = [];

    video.pause();
    video.currentTime = start;

    for (let i = 0; i < frameCount; i++) {
      const time = start + (i / fps);
      await this.seekVideo(video, time);

      this.ctx.drawImage(video, 0, 0, width, height);

      // Convert to WebP
      const blob = await new Promise(resolve => {
        this.canvas.toBlob(resolve, 'image/webp', 0.9);
      });
      frames.push(blob);

      onProgress((i + 1) / frameCount);
    }

    // For simplicity, return first frame as static WebP
    // A full animated WebP implementation would require a library like libwebp
    return frames[0];
  }

  /**
   * Convert/trim video to WebM
   */
  async toWebM(video, options = {}) {
    const {
      width = 640,
      height = 480,
      start = 0,
      end = video.duration,
      onProgress = () => {}
    } = options;

    this.canvas.width = width;
    this.canvas.height = height;

    // Create a new video recording from canvas
    const stream = this.canvas.captureStream(30);
    const recorder = new MediaRecorder(stream, {
      mimeType: 'video/webm;codecs=vp9',
      videoBitsPerSecond: 2500000
    });

    const chunks = [];
    recorder.ondataavailable = (e) => chunks.push(e.data);

    return new Promise((resolve) => {
      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        onProgress(1);
        resolve(blob);
      };

      recorder.start();
      video.currentTime = start;
      video.play();

      // Draw video frames to canvas
      const drawFrame = () => {
        if (video.currentTime >= end || video.ended) {
          recorder.stop();
          video.pause();
          return;
        }

        this.ctx.drawImage(video, 0, 0, width, height);
        onProgress((video.currentTime - start) / (end - start));
        requestAnimationFrame(drawFrame);
      };

      video.addEventListener('play', drawFrame, { once: true });
    });
  }

  /**
   * Seek video to specific time
   */
  seekVideo(video, time) {
    return new Promise((resolve) => {
      video.currentTime = time;
      video.addEventListener('seeked', () => resolve(), { once: true });
    });
  }

  /**
   * Extract single frame as image
   */
  async extractFrame(video, time, width, height) {
    this.canvas.width = width;
    this.canvas.height = height;

    await this.seekVideo(video, time);
    this.ctx.drawImage(video, 0, 0, width, height);

    return new Promise((resolve) => {
      this.canvas.toBlob(resolve, 'image/png');
    });
  }
}

// Make available globally
if (typeof window !== 'undefined') {
  window.VideoConverter = VideoConverter;
}
