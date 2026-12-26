// Which device is this? touch: controls for fingers. weak: a graphics chip that shares the computer's memory.
// phone: the lighter city, for phones and for laptops with such a chip (?full and ?light choose by hand).
export const touch=Math.min(innerWidth,innerHeight)<600||matchMedia('(pointer:coarse)').matches;
export const chip=(()=>{try{const g=document.createElement('canvas').getContext('webgl2'),e=g.getExtension('WEBGL_debug_renderer_info'),n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));g.getExtension('WEBGL_lose_context')?.loseContext();return n}catch{return''}})();
export const weak=touch?/Mali-[GT][0-7]\d\b|Adreno \(TM\) [3-6]\d\d|PowerVR/.test(chip):/Intel(?!.*Arc)|UHD|Iris|Adreno|Radeon\(TM\) (Graphics|Vega)|Mali/.test(chip);
export const phone=touch||/[?&]light\b/.test(location.search)||weak&&!/[?&]full\b/.test(location.search);
export const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
