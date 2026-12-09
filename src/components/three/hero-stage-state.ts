/**
 * Estado mutável compartilhado entre GSAP ScrollTrigger / Drag (mouse + touch) e Three.js useFrame.
 * Evita 100% de re-renders React durante rolagem, movimento ou arraste (60fps reais).
 */
export interface HeroStageState {
  progress: number;
  pointerX: number;
  pointerY: number;
  dragRotY: number;
  dragRotX: number;
  dragVelY: number;
  dragVelX: number;
  isDragging: boolean;
  isMobile: boolean;
  isReduced: boolean;
}

export function createHeroStageState(): HeroStageState {
  return {
    progress: 0,
    pointerX: 0,
    pointerY: 0,
    dragRotY: 0,
    dragRotX: 0,
    dragVelY: 0,
    dragVelX: 0,
    isDragging: false,
    isMobile: false,
    isReduced: false,
  };
}
