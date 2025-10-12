/**
 * gif.js - JavaScript GIF encoding library
 * Simplified version for Chrome extension use
 * Based on gif.js by Johan Nordberg
 */

(function() {
  const GIF = function(options) {
    this.running = false;
    this.options = {};
    this.frames = [];
    this.freeWorkers = [];
    this.activeWorkers = [];
    this.setOptions(options);

    for (let i = 0; i < this.options.workers; i++) {
      this.freeWorkers.push(new Worker(this.options.workerScript));
    }
  };

  GIF.prototype.setOptions = function(options) {
    this.options = Object.assign({
      workers: 2,
      repeat: 0, // 0 = loop forever
      quality: 10, // lower is better
      width: null,
      height: null,
      transparent: null,
      workerScript: 'lib/gif.worker.js'
    }, options);
  };

  GIF.prototype.addFrame = function(element, options) {
    options = options || {};

    let frame = {};
    frame.transparent = this.options.transparent;

    if (element instanceof ImageData) {
      frame.data = element.data;
    } else if (element instanceof CanvasRenderingContext2D || element instanceof WebGLRenderingContext) {
      if (options.copy) {
        frame.data = this.getContextData(element);
      } else {
        frame.context = element;
      }
    } else if (element.getContext) {
      if (options.copy) {
        frame.data = this.getContextData(element.getContext('2d'));
      } else {
        frame.context = element.getContext('2d');
      }
    } else {
      throw new Error('Invalid frame');
    }

    frame.delay = options.delay || 0;
    frame.width = this.options.width;
    frame.height = this.options.height;

    this.frames.push(frame);
  };

  GIF.prototype.render = function() {
    if (this.running) {
      throw new Error('Already rendering');
    }

    this.running = true;
    this.nextFrame = 0;
    this.finishedFrames = 0;
    this.imageParts = [];

    const numFrames = this.frames.length;
    const numWorkers = this.options.workers;

    this.emit('start');
    this.renderNextFrame();
  };

  GIF.prototype.abort = function() {
    this.running = false;
  };

  GIF.prototype.renderNextFrame = function() {
    if (!this.running) return;

    if (this.nextFrame >= this.frames.length) {
      return;
    }

    const frame = this.frames[this.nextFrame++];

    let worker = this.freeWorkers.pop();
    if (!worker) {
      // All workers busy, wait
      setTimeout(() => this.renderNextFrame(), 10);
      return;
    }

    const that = this;
    const frameIndex = this.nextFrame - 1;

    worker.onmessage = function(event) {
      that.activeWorkers.splice(that.activeWorkers.indexOf(worker), 1);
      that.freeWorkers.push(worker);

      that.imageParts[frameIndex] = event.data;
      that.finishedFrames++;

      that.emit('progress', that.finishedFrames / that.frames.length);

      if (that.finishedFrames === that.frames.length) {
        that.finishRendering();
      }

      that.renderNextFrame();
    };

    this.activeWorkers.push(worker);

    // Get frame data
    let frameData = frame.data;
    if (!frameData && frame.context) {
      frameData = this.getContextData(frame.context);
    }

    worker.postMessage({
      index: frameIndex,
      data: frameData,
      width: frame.width,
      height: frame.height,
      delay: frame.delay,
      transparent: frame.transparent,
      quality: this.options.quality,
      repeat: this.options.repeat,
      first: frameIndex === 0,
      last: frameIndex === this.frames.length - 1
    });

    this.renderNextFrame();
  };

  GIF.prototype.finishRendering = function() {
    const data = this.imageParts;

    // Combine all parts into single GIF
    const gif = this.combineFrames(data);

    this.running = false;
    this.emit('finished', new Blob([gif], { type: 'image/gif' }));
  };

  GIF.prototype.combineFrames = function(frames) {
    // Simplified GIF combining
    // In a real implementation, this would properly encode the GIF format
    const totalLength = frames.reduce((sum, f) => sum + f.byteLength, 0);
    const result = new Uint8Array(totalLength);

    let offset = 0;
    frames.forEach(frame => {
      result.set(new Uint8Array(frame), offset);
      offset += frame.byteLength;
    });

    return result;
  };

  GIF.prototype.getContextData = function(context) {
    return context.getImageData(0, 0, this.options.width, this.options.height).data;
  };

  GIF.prototype.on = function(event, callback) {
    if (!this.events) this.events = {};
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(callback);
  };

  GIF.prototype.emit = function(event) {
    if (!this.events || !this.events[event]) return;

    const args = Array.prototype.slice.call(arguments, 1);
    this.events[event].forEach(callback => {
      callback.apply(this, args);
    });
  };

  // Export
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = GIF;
  } else {
    window.GIF = GIF;
  }
})();
