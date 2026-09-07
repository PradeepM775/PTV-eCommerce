/* Visual-only background; does not interact with storefront state. */
(() => {
 'use strict';
 if (document.body.classList.contains('admin-body') || document.querySelector('.store-ambient')) return;
 const layer = document.createElement('div');
 layer.className = 'store-ambient';
 layer.id = 'storeAmbient';
 layer.setAttribute('aria-hidden', 'true');
 layer.innerHTML = '<span class="store-ambient__orb store-ambient__orb--one"></span><span class="store-ambient__orb store-ambient__orb--two"></span><span class="store-ambient__orb store-ambient__orb--three"></span><span class="store-ambient__cursor"></span>';
 document.body.prepend(layer);
 const cursor = layer.querySelector('.store-ambient__cursor');
 const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
 const pointer = window.matchMedia('(hover: hover) and (pointer: fine)');
 let frame = 0, x = 0, y = 0, targetX = 0, targetY = 0, visible = false;
 const enabled = () => !motion.matches && pointer.matches && !document.hidden;
 function stop() {
  cancelAnimationFrame(frame);
  frame = 0;
  visible = false;
  layer.classList.remove('is-tracking');
 }
 function paint() {
  frame = 0;
  if (!enabled() || !visible) return;
  x += (targetX - x) * .12;
  y += (targetY - y) * .12;
  cursor.style.transform = `translate3d(${x - 260}px, ${y - 260}px, 0)`;
  if (Math.abs(targetX - x) + Math.abs(targetY - y) > .2) frame = requestAnimationFrame(paint);
 }
 document.addEventListener('pointermove', event => {
  if (!enabled() || event.pointerType === 'touch') return;
  targetX = event.clientX;
  targetY = event.clientY;
  if (!visible) { x = targetX; y = targetY; visible = true; layer.classList.add('is-tracking'); }
  if (!frame) frame = requestAnimationFrame(paint);
 }, { passive: true });
 document.documentElement.addEventListener('pointerleave', stop);
 window.addEventListener('blur', stop);
 document.addEventListener('visibilitychange', () => {
  layer.querySelectorAll('.store-ambient__orb').forEach(orb => { orb.style.animationPlayState = document.hidden ? 'paused' : 'running'; });
  if (document.hidden) stop();
 });
 motion.addEventListener('change', stop);
 pointer.addEventListener('change', stop);
})();
