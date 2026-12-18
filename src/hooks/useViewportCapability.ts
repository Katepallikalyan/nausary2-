import { useEffect, useState } from 'react';

export function useViewportCapability() {
  const [isMobile, setIsMobile] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    return window.innerWidth < 768;
  });

  const [hasWebGL, setHasWebGL] = useState<boolean>(() => {
    if (typeof document === 'undefined') return true;
    try {
      const canvas = document.createElement('canvas');
      return !!(
        window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
      );
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const checkViewport = () => setIsMobile(window.innerWidth < 768);
    checkViewport();
    window.addEventListener('resize', checkViewport, { passive: true });

    try {
      const canvas = document.createElement('canvas');
      setHasWebGL(!!(canvas.getContext('webgl2') || canvas.getContext('webgl')));
    } catch {
      setHasWebGL(false);
    }

    return () => window.removeEventListener('resize', checkViewport);
  }, []);

  return { isMobile, hasWebGL };
}
