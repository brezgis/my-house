// The house's materials: the engine's, with its own window glass.

import { makeMaterials as engineMaterials } from 'shared/materials.js';

export const makeMaterials = (renderer, quality) => engineMaterials(renderer, quality, ({ THREE }) => ({
  glass: new THREE.MeshStandardMaterial({ color: 0x56646a, transparent: true, opacity: 0.3, roughness: 0.04, metalness: 0, envMapIntensity: 5, depthWrite: false, side: THREE.DoubleSide }),
}));
