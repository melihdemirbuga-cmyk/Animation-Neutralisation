export type Quality = 'low' | 'high' | 'ultra';
export type WaterDensity='very-low'|'low'|'high'|'ultra';
export const waterCounts:Record<WaterDensity,number>={'very-low':24,low:64,high:112,ultra:176};
export const visual = {
  seed: 229117,
  background: '#111f2d', table: '#09131b',
  exposure: 1.12, lightIntensity: 1,
  cameraMotion: 1,
  defaultWaterDensity:'very-low' as WaterDensity,
  quality: {
    low: { pixelRatio: 1, waterPerWorld: 64, raySteps: 10, shadows: false, post: false, segments: 32 },
    high: { pixelRatio: 1.5, waterPerWorld: 112, raySteps: 20, shadows: true, post: true, segments: 64 },
    ultra: { pixelRatio: 2, waterPerWorld: 176, raySteps: 30, shadows: true, post: true, segments: 80 }
  },
  adaptiveResolution: true,
  autoHideMilliseconds: 1800
};
