'use strict';

/* Pantalla completa + horizontal: en Android se activa solo con el primer toque (los navegadores exigen un gesto del usuario) */
const isAndroid = /Android/i.test(navigator.userAgent);
async function immersive() {
  try {
    if (document.fullscreenEnabled && !document.fullscreenElement)
      await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
  } catch (e) {}
  try {
    if (screen.orientation && screen.orientation.lock) await screen.orientation.lock('landscape');
  } catch (e) {}
}
$('#fs').onclick = async () => {
  try {
    if (document.fullscreenElement) {
      await document.exitFullscreen();
    } else await immersive();
  } catch (e) {}
};
document.addEventListener('fullscreenchange', () => {
  if (!document.fullscreenElement) {
    try {
      screen.orientation && screen.orientation.unlock && screen.orientation.unlock();
    } catch (e) {}
  }
});
if (isAndroid) {
  let tries = 0;
  const auto = () => {
    if (document.fullscreenElement || tries++ >= 2) {
      document.removeEventListener('pointerup', auto);
      return;
    }
    immersive();
  };
  document.addEventListener('pointerup', auto);
}
for (const id of ['#play', '#next', '#again'])
  $(id).addEventListener('click', () => {
    if (isAndroid) immersive();
  });
