import * as T from 'three';

/**
 * What each part of the 3D Bear is made of, by the material names in his model file
 * (scripts/make-bear-model.ts). Same numbers as the approved page. The small Bear gets
 * plainer materials: at that size nobody can see the difference, and it's much less work.
 */
export function bearMaterials(small: boolean): Record<string, T.MeshStandardMaterial | T.MeshBasicMaterial> {
  const std = (o: T.MeshStandardMaterialParameters) => new T.MeshStandardMaterial({ roughness: 0.75, ...o });
  const shiny = (o: T.MeshPhysicalMaterialParameters) =>
    small ? std({ color: o.color ?? '#ffffff', vertexColors: o.vertexColors ?? false, roughness: 0.2 }) : new T.MeshPhysicalMaterial(o);
  const gloss = { roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.04, envMapIntensity: 1.5 };
  const fur = { roughness: 0.46, clearcoat: 0.3, clearcoatRoughness: 0.38 };
  return {
    fur: small
      ? std({ vertexColors: true, roughness: 0.5 })
      : new T.MeshPhysicalMaterial({ ...fur, vertexColors: true, sheen: 0.35, sheenRoughness: 0.5, sheenColor: new T.Color('#ffcf9a') }),
    lid: small ? std({ color: '#cb9059', roughness: 0.5, side: T.DoubleSide }) : new T.MeshPhysicalMaterial({ ...fur, color: '#cb9059', side: T.DoubleSide }),
    eye: shiny({ ...gloss, vertexColors: true }),
    nose: shiny({ ...gloss, color: '#4a2413' }),
    white: new T.MeshBasicMaterial({ color: '#ffffff', toneMapped: false }),
    dark: std({ color: '#35190b', roughness: 0.45 }),
    brow: std({ color: '#8a5429', roughness: 0.6 }),
    mouth: new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide }),
    tongue: std({ color: '#ff7d7a', roughness: 0.3 }),
    cloth: std({ map: dots(), roughness: 0.85, side: T.DoubleSide }),
    hem: std({ color: '#ec4438', roughness: 0.6 }),
    wool: std({ color: '#ffffff', roughness: 0.9, emissive: new T.Color('#8fbcff'), emissiveIntensity: 0.12 }),
    knit: std({ color: '#ee4148', roughness: 0.85 }),
    straw: std({ color: '#f0c65a', roughness: 0.8, side: T.DoubleSide }),
    hat: shiny({ color: '#ffc42e', roughness: 0.3, clearcoat: 0.6, clearcoatRoughness: 0.2 }),
    cap: std({ color: '#55c264', roughness: 0.7 }),
    capPeak: std({ color: '#379a4b', roughness: 0.6 }),
    driverCap: std({ color: '#3f96f2', roughness: 0.7 }),
    driverBand: std({ color: '#2a5fae', roughness: 0.6 }),
    pilotCap: std({ color: '#3a6fc0', roughness: 0.65 }),
    pilotBand: std({ color: '#24406e', roughness: 0.6 }),
    helmetTrim: std({ color: '#c93230', roughness: 0.5 }),
    capBadge: std({ color: '#ffffff', roughness: 0.4 }),
  };
}

let cloth: T.Texture | undefined;
/** The bib's white cloth with red dots (drawn here, so the model file needs no pictures). */
function dots(): T.Texture {
  if (cloth) return cloth;
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d')!;
  x.fillStyle = '#fffdf8';
  x.fillRect(0, 0, 256, 256);
  x.fillStyle = '#ec4438';
  for (const at of [64, 192]) {
    x.beginPath();
    x.arc(at, at, 31, 0, 7);
    x.fill();
  }
  cloth = new T.CanvasTexture(c);
  cloth.colorSpace = T.SRGBColorSpace;
  cloth.anisotropy = 4;
  cloth.wrapS = cloth.wrapT = T.RepeatWrapping;
  cloth.repeat.set(1.35, 1.35);
  return cloth;
}
