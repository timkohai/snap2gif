/**
 * gif.js Web Worker
 * Handles GIF frame encoding in a separate thread
 */

self.onmessage = function(event) {
  const frame = event.data;

  // Simplified GIF encoding
  // In a production implementation, this would use proper GIF encoding algorithms
  // like NeuQuant for color quantization and LZW for compression

  const encodedFrame = encodeFrame(frame);

  self.postMessage(encodedFrame, [encodedFrame]);
};

function encodeFrame(frame) {
  const { data, width, height, delay, quality, transparent, first, last } = frame;

  // Create a simple encoded frame structure
  // This is a placeholder - real GIF encoding is much more complex

  const headerSize = first ? 800 : 0; // GIF header on first frame
  const frameSize = Math.floor((width * height * 4) / quality);

  const buffer = new ArrayBuffer(headerSize + frameSize + 8);
  const view = new Uint8Array(buffer);

  if (first) {
    // GIF89a header
    view[0] = 0x47; // G
    view[1] = 0x49; // I
    view[2] = 0x46; // F
    view[3] = 0x38; // 8
    view[4] = 0x39; // 9
    view[5] = 0x61; // a

    // Logical screen descriptor
    view[6] = width & 0xff;
    view[7] = (width >> 8) & 0xff;
    view[8] = height & 0xff;
    view[9] = (height >> 8) & 0xff;
    view[10] = 0xf7; // Global color table flag, color resolution, sort flag
    view[11] = 0x00; // Background color index
    view[12] = 0x00; // Pixel aspect ratio

    // Global color table (simplified)
    let offset = 13;
    for (let i = 0; i < 256; i++) {
      view[offset++] = i;
      view[offset++] = i;
      view[offset++] = i;
    }

    // Application extension for looping
    view[offset++] = 0x21; // Extension introducer
    view[offset++] = 0xff; // Application extension
    view[offset++] = 0x0b; // Block size
    // "NETSCAPE2.0"
    view[offset++] = 0x4e;
    view[offset++] = 0x45;
    view[offset++] = 0x54;
    view[offset++] = 0x53;
    view[offset++] = 0x43;
    view[offset++] = 0x41;
    view[offset++] = 0x50;
    view[offset++] = 0x45;
    view[offset++] = 0x32;
    view[offset++] = 0x2e;
    view[offset++] = 0x30;
    view[offset++] = 0x03; // Sub-block size
    view[offset++] = 0x01; // Sub-block ID
    view[offset++] = 0x00; // Loop count low byte
    view[offset++] = 0x00; // Loop count high byte
    view[offset++] = 0x00; // Block terminator
  }

  // Graphics control extension
  let offset = headerSize;
  view[offset++] = 0x21; // Extension introducer
  view[offset++] = 0xf9; // Graphic control label
  view[offset++] = 0x04; // Block size
  view[offset++] = transparent !== null ? 0x09 : 0x00; // Disposal method, transparency flag
  view[offset++] = (delay / 10) & 0xff; // Delay time low byte
  view[offset++] = ((delay / 10) >> 8) & 0xff; // Delay time high byte
  view[offset++] = transparent !== null ? transparent : 0x00; // Transparent color index
  view[offset++] = 0x00; // Block terminator

  // Image descriptor
  view[offset++] = 0x2c; // Image separator
  view[offset++] = 0x00; // Left position low byte
  view[offset++] = 0x00; // Left position high byte
  view[offset++] = 0x00; // Top position low byte
  view[offset++] = 0x00; // Top position high byte
  view[offset++] = width & 0xff; // Width low byte
  view[offset++] = (width >> 8) & 0xff; // Width high byte
  view[offset++] = height & 0xff; // Height low byte
  view[offset++] = (height >> 8) & 0xff; // Height high byte
  view[offset++] = 0x00; // Packed fields

  // Simplified image data (should be LZW compressed)
  // In a real implementation, this would be properly encoded
  const imageDataSize = frameSize - (offset - headerSize);
  for (let i = 0; i < imageDataSize && offset < view.length; i++) {
    if (data && i * quality < data.length) {
      view[offset++] = data[Math.floor(i * quality)];
    } else {
      view[offset++] = 0;
    }
  }

  // Trailer on last frame
  if (last) {
    view[view.length - 1] = 0x3b;
  }

  return buffer;
}
