export type Palette = {
  dominant: string;
  dark: string;
  light: string;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeHex(hex: string): string {
  let value = hex.trim();
  if (!value.startsWith("#")) value = `#${value}`;
  if (value.length === 4) {
    value = `#${value[1]}${value[1]}${value[2]}${value[2]}${value[3]}${value[3]}`;
  }
  return /^#[0-9a-fA-F]{6}$/.test(value) ? value : "#1b3b29";
}

export function hexToRgb(hex: string): [number, number, number] {
  const normalized = normalizeHex(hex);
  return [
    Number.parseInt(normalized.slice(1, 3), 16),
    Number.parseInt(normalized.slice(3, 5), 16),
    Number.parseInt(normalized.slice(5, 7), 16),
  ];
}

export function rgbToHex(r: number, g: number, b: number): string {
  const toHex = (n: number) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function mix(hex: string, target: string, amount: number): string {
  const [r1, g1, b1] = hexToRgb(hex);
  const [r2, g2, b2] = hexToRgb(target);
  return rgbToHex(
    r1 + (r2 - r1) * amount,
    g1 + (g2 - g1) * amount,
    b1 + (b2 - b1) * amount,
  );
}

export function paletteFromColor(color: string): Palette {
  const dominant = normalizeHex(color);
  const [r, g, b] = hexToRgb(dominant);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const base = luminance > 0.72 ? mix(dominant, "#8c5a2c", 0.35) : dominant;
  return {
    dominant: base,
    dark: mix(base, "#06170f", 0.78),
    light: mix(base, "#fff6e4", 0.34),
  };
}

/** Picks the most characteristic colour from a cover photo. */
export async function paletteFromImage(src: string): Promise<Palette | null> {
  if (typeof document === "undefined" || !src) return null;
  try {
    const image = await loadImage(src);
    const canvas = document.createElement("canvas");
    const size = 42;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(image, 0, 0, size, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    const buckets = new Map<string, { count: number; r: number; g: number; b: number; score: number }>();
    for (let i = 0; i < data.length; i += 4) {
      const alpha = data[i + 3];
      if (alpha < 200) continue;
      const r = data[i];
      const g = data[i + 1];
      const b = data[i + 2];
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const light = (max + min) / 2;
      if (light < 24 || light > 244) continue;
      const saturation = max === 0 ? 0 : (max - min) / max;
      const key = `${r >> 5}-${g >> 5}-${b >> 5}`;
      const bucket = buckets.get(key) ?? { count: 0, r: 0, g: 0, b: 0, score: 0 };
      bucket.count += 1;
      bucket.r += r;
      bucket.g += g;
      bucket.b += b;
      bucket.score += 0.35 + saturation * 1.9 + (1 - Math.abs(light - 125) / 150) * 0.5;
      buckets.set(key, bucket);
    }
    let best: { score: number; color: string } | null = null;
    for (const bucket of buckets.values()) {
      if (bucket.count < 6) continue;
      const r = bucket.r / bucket.count;
      const g = bucket.g / bucket.count;
      const b = bucket.b / bucket.count;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const light = (max + min) / 2;
      // keep it readable behind cream cards – avoid near-white / near-black
      const adjustedLight = clamp(light, 46, 168);
      const factor = light === 0 ? 1 : adjustedLight / light;
      const color = rgbToHex(r * factor, g * factor, b * factor);
      const score = bucket.score * Math.log2(bucket.count + 1);
      if (!best || score > best.score) best = { score, color };
    }
    if (!best) return paletteFromColor("#1b3b29");
    return {
      dominant: best.color,
      dark: mix(best.color, "#06170f", 0.76),
      light: mix(best.color, "#fff4df", 0.3),
    };
  } catch {
    return null;
  }
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.decoding = "async";
    // Vzdálené obálky (Open Library) mají CORS povolené – bez toho by se nedaly přečíst barvy.
    if (/^https?:/.test(src)) image.crossOrigin = "anonymous";
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Obrázek se nepodařilo načíst"));
    image.src = src;
  });
}

/**
 * Reads a photo from the phone, keeps the long edge at 720 px and turns it into
 * a compact JPEG data URL, so the whole library stays fast and offline-ready.
 */
export async function fileToCover(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) throw new Error("Vyber prosím obrázek.");
  if (file.size > 14 * 1024 * 1024) throw new Error("Fotka je moc velká (max. 14 MB).");
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Fotku se nepodařilo načíst."));
    reader.readAsDataURL(file);
  });
  const image = await loadImage(dataUrl);
  const maxEdge = 760;
  const scale = Math.min(1, maxEdge / Math.max(image.width, image.height));
  const width = Math.max(1, Math.round(image.width * scale));
  const height = Math.max(1, Math.round(image.height * scale));
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return dataUrl;
  ctx.fillStyle = "#fffaf2";
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL("image/jpeg", 0.84);
}
