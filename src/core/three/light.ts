import * as T from 'three';

/**
 * THE LIGHT everything in 3D stands in: a soft sky, a warm sun from the top left, a cool edge
 * from behind. The game uses it, and so does the tool that takes the menu pictures
 * (scripts/pictures), so they always match. Returns the sun (the light that throws shadows).
 */
export function lightUp(s: T.Scene, shadowSize: number): T.DirectionalLight {
  s.add(new T.HemisphereLight('#e2f2ff', '#d79a62', 1.35));
  const sun = new T.DirectionalLight('#fff0d2', 2.9);
  // (Always on: switching a light's shadows on or off makes the iPad rebuild every material.)
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  sun.shadow.radius = 5;
  sun.shadow.normalBias = 0.03;
  const rim = new T.DirectionalLight('#d5edff', 1.9);
  rim.position.set(6, 5, -7);
  s.add(sun, sun.target, rim);
  s.environmentIntensity = 0.5;
  return sun;
}

/** How bright the finished picture is, and how bright colors roll off. */
export function setTone(renderer: T.WebGLRenderer): void {
  renderer.toneMapping = T.NeutralToneMapping;
  renderer.toneMappingExposure = 1.04;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFShadowMap;
}

/** What shiny things (eyes, nose, hat) reflect: one big soft window, one strip light. */
export function studioLight(renderer: T.WebGLRenderer): T.Texture {
  const e = new T.Scene();
  e.background = new T.Color('#a9cfe8');
  const box = (color: string, k: number, at: T.Vector3Tuple, size: T.Vector3Tuple) => {
    const m = new T.Mesh(new T.BoxGeometry(...size), new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(k) }));
    m.position.set(...at);
    e.add(m);
  };
  box('#fff6e6', 5, [-5, 6, 6], [4.5, 3.5, 0.2]);
  box('#ffffff', 4, [7, 4, 2], [0.2, 5, 1.6]);
  box('#e0b27a', 1, [0, -5, 0], [30, 0.2, 30]);
  const maker = new T.PMREMGenerator(renderer);
  const tex = maker.fromScene(e, 0.05).texture;
  maker.dispose();
  return tex;
}
