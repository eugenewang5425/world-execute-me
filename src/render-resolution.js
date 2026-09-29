// Scene coordinates stay in design pixels. Raster surfaces use physical pixels.
// Opt in with ?scale=2; the default 1080p path retains native canvas behavior.
export const renderScale = Number(new URLSearchParams(location.search).get('scale') || 1);
if (![1, 2].includes(renderScale)) throw Error('Render scale must be 1 or 2');
const surfaces = new WeakMap(), contexts = new WeakMap();
const px = (value, factor) => String(value).replace(/([\d.]+)px/g, (_, n) => `${Number(n) * factor}px`);

export function frameCanvas(width = 1920, height = 1080, canvas = document.createElement('canvas')) {
  canvas.width = width * renderScale;
  canvas.height = height * renderScale;
  surfaces.set(canvas, { width, height, scale: renderScale });
  const nativeGetContext = canvas.getContext.bind(canvas);
  const evidence = { logicalWidth: width, logicalHeight: height, width: canvas.width, height: canvas.height };
  (window.__renderSurfaces ??= []).push(evidence);
  canvas.getContext = (type, ...args) => {
    evidence.type = type;
    const context = nativeGetContext(type, ...args);
    if (type.startsWith('webgl') && context) {
      evidence.drawingBufferWidth = context.drawingBufferWidth;
      evidence.drawingBufferHeight = context.drawingBufferHeight;
    }
    return type === '2d' && context ? frameContext(context) : context;
  };
  return canvas;
}

function frameContext(ctx) {
  if (renderScale === 1) return ctx;
  if (contexts.has(ctx)) return contexts.get(ctx);
  const scale = renderScale;
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const functions = new Map();
  const proxy = new Proxy(ctx, {
    get(target, key) {
      if (key === 'setTransform') return (...args) => {
        if (args.length === 1) { const m = args[0]; args = [m.a, m.b, m.c, m.d, m.e, m.f]; }
        if (!args.length) args = [1, 0, 0, 1, 0, 0];
        target.setTransform(...args.map(n => n * scale));
      };
      if (key === 'resetTransform') return () => target.setTransform(scale, 0, 0, scale, 0, 0);
      if (key === 'drawImage') return (image, ...args) => {
        const source = surfaces.get(image);
        if (source) {
          if (args.length === 2) args.push(source.width, source.height);
          else if (args.length === 8) args = args.map((n, i) => i < 4 ? n * source.scale : n);
        }
        target.drawImage(image, ...args);
      };
      if (key === 'filter') return px(target.filter, 1 / scale);
      if (['shadowBlur', 'shadowOffsetX', 'shadowOffsetY'].includes(key)) return target[key] / scale;
      const value = Reflect.get(target, key, target);
      if (typeof value !== 'function') return value;
      if (!functions.has(key)) functions.set(key, value.bind(target));
      return functions.get(key);
    },
    set(target, key, value) {
      if (key === 'filter') value = px(value, scale);
      if (['shadowBlur', 'shadowOffsetX', 'shadowOffsetY'].includes(key)) value *= scale;
      return Reflect.set(target, key, value, target);
    },
  });
  contexts.set(ctx, proxy);
  return proxy;
}
