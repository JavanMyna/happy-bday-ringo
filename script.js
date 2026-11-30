'use strict';

const archive = window.ARCHIVE;
const scenes = [...document.querySelectorAll('.scene')];
const order = scenes.map(scene => scene.id);
const openButton = document.querySelector('#open-archive');
const music = document.querySelector('#music');
const effects = Object.fromEntries(Object.entries(archive.sounds).map(([name, settings]) => {
  const audio = new Audio();
  audio.preload = 'auto';
  audio.volume = settings.volume;
  return [name, audio];
}));
const soundControls = document.querySelector('#sound-controls');
const soundButton = document.querySelector('#sound-toggle');
const soundLabel = document.querySelector('#sound-label');
const audioStatus = document.querySelector('#audio-status');
const dialog = document.querySelector('#lightbox');
const lightboxImage = document.querySelector('#lightbox-image');
const lightboxFallback = document.querySelector('#lightbox-fallback');
const previousButton = document.querySelector('#previous-photo');
const nextButton = document.querySelector('#next-photo');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const timers = new Set();
let activeScene = scenes[0];
let transitioning = false;
let revealObserver;
let currentPhotos = [];
let currentIndex = 0;
let returnFocus;
let session = 0;
let wished = false;
let introComplete = false;
let introTimer;
const introAnimations = [];

function later(callback, delay) {
  const timer = setTimeout(() => {
    timers.delete(timer);
    callback();
  }, delay);
  timers.add(timer);
  return timer;
}

function clearSceneWork() {
  for (const timer of timers) clearTimeout(timer);
  timers.clear();
  for (const animation of introAnimations) animation.cancel();
  introAnimations.length = 0;
  revealObserver?.disconnect();
  revealObserver = undefined;
}

function revealPhotos() {
  if (reducedMotion.matches || !('IntersectionObserver' in window)) return;
  document.body.classList.add('motion-ready');
  revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('is-visible');
      revealObserver.unobserve(entry.target);
    }
  }, { threshold: 0.08 });
  activeScene.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
}

function enterScene() {
  if (activeScene.id === 'chapter') startIntro();
  if (activeScene.id === 'fragments') {
    if (!document.querySelector('#photo-grid').childElementCount) createPhotos();
    revealPhotos();
  }
  if (activeScene.id === 'final') revealFinalPhoto();
  if (activeScene.id === 'ending') renderLetter();
}

function showScene(id, { replay = false } = {}) {
  const incoming = document.getElementById(id);
  if (transitioning || incoming === activeScene) return false;
  if (!replay && order.indexOf(id) !== order.indexOf(activeScene.id) + 1) return false;
  if (activeScene.id === 'chapter' && !introComplete && !replay) return false;
  if (activeScene.id === 'cake' && !wished && !replay) return false;
  transitioning = true;
  clearSceneWork();
  const outgoing = activeScene;
  outgoing.inert = true;
  outgoing.classList.add('scene-leaving');
  later(() => {
    outgoing.hidden = true;
    outgoing.inert = false;
    outgoing.classList.remove('scene-leaving', 'scene-active');
    activeScene = incoming;
    incoming.hidden = false;
    incoming.classList.add('scene-active');
    window.scrollTo({ top: 0, behavior: 'instant' });
    enterScene();
    incoming.querySelector('h1, h2')?.focus({ preventScroll: true });
    later(() => { transitioning = false; }, reducedMotion.matches ? 0 : 450);
  }, reducedMotion.matches ? 0 : 240);
  return true;
}

document.querySelectorAll('[data-next]').forEach(button => {
  button.addEventListener('click', () => {
    if (button.closest('.scene') === activeScene && !button.hidden && showScene(button.dataset.next)) playEffect('click');
  });
});

function updateSound() {
  const enabled = !music.muted;
  for (const effect of Object.values(effects)) effect.muted = !enabled;
  soundLabel.textContent = enabled ? 'Sound on' : 'Sound off';
  soundButton.setAttribute('aria-label', enabled ? 'Mute all sounds' : 'Unmute sounds');
  soundButton.setAttribute('aria-pressed', String(enabled));
}

async function playEffect(name) {
  const effect = effects[name];
  if (music.muted || effect.error || effect.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) return;
  try {
    effect.currentTime = 0;
    await effect.play();
  } catch {
    // A blocked or unavailable effect must never interrupt the archive.
  }
}

function stopEffects() {
  for (const effect of Object.values(effects)) {
    effect.pause();
    effect.currentTime = 0;
  }
}

async function playMusic() {
  const thisSession = session;
  audioStatus.textContent = '';
  try {
    if (music.error) music.load();
    await music.play();
  } catch (error) {
    if (thisSession !== session) return;
    audioStatus.textContent = error.name === 'NotAllowedError'
      ? 'Toggle sound off and on to try starting the music again.'
      : 'Music is unavailable. Toggle sound off and on to retry.';
  }
  if (thisSession === session) updateSound();
}

music.volume = archive.music.volume;
soundButton.title = archive.music.title;
for (const event of ['play', 'pause', 'volumechange']) music.addEventListener(event, updateSound);
music.addEventListener('error', () => {
  if (!soundControls.hidden) audioStatus.textContent = 'Music is unavailable. The archive is still here.';
  updateSound();
});
soundButton.addEventListener('click', () => {
  music.muted = !music.muted;
  updateSound();
  if (music.muted) stopEffects();
  else {
    playEffect('click');
    if (music.paused && !music.ended) playMusic();
  }
});

function createPhoto(photo, label, onOpen) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'photo-button';
  button.setAttribute('aria-label', `Enlarge ${photo.alt}`);
  const image = document.createElement('img');
  image.alt = photo.alt;
  image.loading = 'lazy';
  image.decoding = 'async';
  const fallback = document.createElement('span');
  fallback.className = 'photo-placeholder';
  fallback.textContent = 'Photograph not available yet';
  fallback.hidden = true;
  image.addEventListener('error', () => {
    image.hidden = true;
    fallback.hidden = false;
  });
  image.src = photo.src;
  button.append(image, fallback);
  if (label) {
    const footer = document.createElement('span');
    footer.className = 'print-footer';
    const number = document.createElement('span');
    number.textContent = label;
    const expand = document.createElement('span');
    expand.textContent = '↗';
    expand.setAttribute('aria-hidden', 'true');
    footer.append(number, expand);
    button.append(footer);
  }
  button.addEventListener('click', () => onOpen(button));
  return button;
}

function renderLetter() {
  const letter = document.querySelector('#letter');
  letter.replaceChildren();
  letter.hidden = typeof archive.letter !== 'string' || !archive.letter.trim();
  if (letter.hidden) return;
  for (const paragraph of archive.letter.trim().split(/\n\s*\n/)) {
    const p = document.createElement('p');
    p.textContent = paragraph;
    letter.append(p);
  }
}

function createPhotos() {
  archive.photos.forEach((photo, index) => {
    const figure = document.createElement('figure');
    figure.className = 'photo-card reveal';
    figure.append(createPhoto(photo, `r${index + 1}.jpg`, button => openPhoto(archive.photos, index, button)));
    document.querySelector('#photo-grid').append(figure);
  });
}

function revealFinalPhoto() {
  const container = document.querySelector('#final-photo');
  container.append(createPhoto(archive.finalPhoto, '', button => openPhoto([archive.finalPhoto], 0, button)));
}

openButton.addEventListener('click', () => {
  if (activeScene.id !== 'cover' || transitioning) return;
  session++;
  playEffect('click');
  // This call stays in the click handler: browsers require a user gesture.
  playMusic();
  soundControls.hidden = false;
  showScene('chapter');
});

document.querySelector('#replay').addEventListener('click', () => {
  if (activeScene.id !== 'ending' || transitioning) return;
  stopEffects();
  playEffect('click');
  session++;
  clearSceneWork();
  if (dialog.open) dialog.close();
  music.pause();
  music.currentTime = 0;
  music.muted = false;
  audioStatus.textContent = '';
  soundControls.hidden = true;
  wished = false;
  introComplete = false;
  document.body.classList.remove('motion-ready');
  document.querySelectorAll('.is-visible').forEach(element => element.classList.remove('is-visible'));
  document.querySelector('#photo-grid').replaceChildren();
  document.querySelector('#final-photo').replaceChildren();
  document.querySelector('#letter').replaceChildren();
  document.querySelector('#intro-messages').replaceChildren();
  document.querySelector('#chapter').classList.remove('intro-complete');
  document.querySelector('#age-transition').hidden = true;
  document.querySelector('#intro-ending').hidden = true;
  document.querySelector('#skip-intro').hidden = false;
  document.querySelector('[data-next="fragments"]').hidden = true;
  document.querySelector('#cake').classList.remove('wish-made', 'celebrating');
  document.querySelector('#candle').disabled = false;
  document.querySelector('#blow-candle').hidden = false;
  document.querySelector('[data-next="final"]').hidden = true;
  document.querySelector('#wish-status').textContent = archive.cake.invitation;
  currentPhotos = [];
  currentIndex = 0;
  returnFocus = undefined;
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  showScene('cover', { replay: true });
});

// Request the full small effects and enough music to begin. A single bounded
// loader covers all assets; no audio plays until an accepted user interaction.
let loadingFinished = false;
let pendingAssets = 2 + Object.keys(effects).length;
let failedAssets = 0;
const loadingCleanups = [];
const loadingTimer = setTimeout(() => finishLoading('The sound is taking its time. You can still open your archive.'), 10000);

function finishLoading(note = '') {
  if (loadingFinished) return;
  loadingFinished = true;
  clearTimeout(loadingTimer);
  loadingCleanups.forEach(cleanup => cleanup());
  loadingCleanups.length = 0;
  document.querySelector('#loading').setAttribute('aria-busy', 'false');
  document.querySelector('#loading-note').textContent = note;
  showScene('cover');
}

function assetPrepared(didFail) {
  if (loadingFinished) return;
  if (didFail) failedAssets++;
  if (--pendingAssets === 0) finishLoading(failedAssets ? 'A few sounds or details could not load. Your archive is ready anyway.' : '');
}

function prepareAudio(audio, src) {
  let settled = false;
  const events = ['canplay', 'canplaythrough', 'progress', 'durationchange'];
  function cleanup() {
    events.forEach(event => audio.removeEventListener(event, ready));
    audio.removeEventListener('error', failed);
  }
  function complete(didFail) {
    if (settled || loadingFinished) return;
    settled = true;
    cleanup();
    assetPrepared(didFail);
  }
  function ready() {
    const prepared = audio === music
      ? audio.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA
      : audio.readyState >= HTMLMediaElement.HAVE_ENOUGH_DATA
        && audio.buffered.length === 1
        && audio.buffered.start(0) <= 0.05
        && audio.buffered.end(0) >= audio.duration - 0.05;
    if (prepared) complete(false);
  }
  function failed() { complete(true); }
  loadingCleanups.push(cleanup);
  events.forEach(event => audio.addEventListener(event, ready));
  audio.addEventListener('error', failed);
  audio.src = src;
  audio.load();
}

function prepareCover() {
  const image = document.querySelector('#cover-image');
  let settled = false;
  function cleanup() {
    image.removeEventListener('load', ready);
    image.removeEventListener('error', failed);
  }
  function complete(didFail) {
    if (settled) return;
    settled = true;
    cleanup();
    if (didFail) image.closest('figure').hidden = true;
    assetPrepared(didFail);
  }
  function ready() { image.decode().then(() => complete(false), failed); }
  function failed() { complete(true); }
  loadingCleanups.push(cleanup);
  image.addEventListener('load', ready);
  image.addEventListener('error', failed);
  image.alt = archive.coverPhoto.alt;
  image.src = archive.coverPhoto.src;
}

document.querySelector('#skip-loading').addEventListener('click', () => {
  if (loadingFinished) return;
  playEffect('click');
  finishLoading('No need to wait. The sounds can catch up when you open the archive.');
});
prepareAudio(music, archive.music.src);
for (const [name, audio] of Object.entries(effects)) prepareAudio(audio, archive.sounds[name].src);
prepareCover();
const firstPrint = new Image();
firstPrint.src = archive.photos[0].src;

function addIntroMessage(message) {
  const p = document.createElement('p');
  p.className = 'intro-line';
  p.textContent = message.text;
  document.querySelector('#intro-messages').append(p);
}

function finishIntro({ immediate = false } = {}) {
  clearTimeout(introTimer);
  timers.delete(introTimer);
  for (const animation of introAnimations) animation.cancel();
  introAnimations.length = 0;
  const chapter = document.querySelector('#chapter');
  const messages = document.querySelector('#intro-messages');
  const lastMessage = archive.intro[archive.intro.length - 1];
  if (reducedMotion.matches) {
    messages.replaceChildren();
    archive.intro.forEach(addIntroMessage);
  } else if (messages.childElementCount !== 1 || messages.firstElementChild.textContent !== lastMessage.text) {
    messages.replaceChildren();
    addIntroMessage(lastMessage);
  }
  const moving = [chapter.querySelector('.eyebrow'), document.querySelector('#chapter-title'), messages];
  const originalTops = moving.map(element => element.getBoundingClientRect().top);
  const age = document.querySelector('#age-transition');
  const note = document.querySelector('#intro-ending');
  const proceed = document.querySelector('[data-next="fragments"]');
  const focusProceed = document.activeElement.id === 'skip-intro';
  chapter.classList.add('intro-complete');
  age.hidden = false;
  note.hidden = false;
  document.querySelector('#skip-intro').hidden = true;
  proceed.hidden = false;
  proceed.disabled = true;
  function complete() {
    introComplete = true;
    proceed.disabled = false;
    if (focusProceed) proceed.focus({ preventScroll: true });
  }
  if (immediate || reducedMotion.matches) {
    complete();
    return;
  }
  // Preserve the rendered positions across the layout change, then move the
  // same elements to their final positions. The final message is never replaced.
  const easing = 'cubic-bezier(.22, .61, .36, 1)';
  moving.forEach((element, index) => {
    const offset = originalTops[index] - element.getBoundingClientRect().top;
    introAnimations.push(element.animate([
      { transform: `translateY(${offset}px)` },
      { transform: 'translateY(0)' }
    ], { duration: 900, easing }));
  });
  [age, note, proceed].forEach((element, index) => {
    introAnimations.push(element.animate(
      [{ opacity: 0 }, { opacity: 1 }],
      { duration: index === 2 ? 500 : 650, delay: [200, 400, 750][index], easing, fill: 'backwards' }
    ));
  });
  introTimer = later(complete, 1250);
}

function startIntro() {
  if (reducedMotion.matches) {
    finishIntro();
    return;
  }
  let index = 0;
  function nextMessage() {
    if (index === archive.intro.length) {
      finishIntro();
      return;
    }
    const message = archive.intro[index++];
    document.querySelector('#intro-messages').replaceChildren();
    addIntroMessage(message);
    document.querySelector('#age-transition').hidden = !message.age;
    introTimer = later(nextMessage, message.duration);
  }
  nextMessage();
}
document.querySelector('#skip-intro').addEventListener('click', () => {
  if (activeScene.id !== 'chapter' || transitioning || introComplete) return;
  playEffect('click');
  finishIntro({ immediate: true });
});
reducedMotion.addEventListener('change', () => {
  if (reducedMotion.matches && activeScene.id === 'chapter' && !introComplete) finishIntro();
  if (reducedMotion.matches) {
    revealObserver?.disconnect();
    document.body.classList.remove('motion-ready');
  }
});

function blowCandle() {
  if (activeScene.id !== 'cake' || transitioning || wished) return;
  wished = true;
  playEffect('blow');
  activeScene.classList.add('wish-made');
  document.querySelector('#candle').disabled = true;
  document.querySelector('#blow-candle').hidden = true;
  const delay = Number.isFinite(effects.blow.duration) ? effects.blow.duration * 1000 : 840;
  later(() => {
    activeScene.classList.add('celebrating');
    playEffect('pop');
    document.querySelector('#wish-status').textContent = archive.cake.celebration;
    const proceed = document.querySelector('[data-next="final"]');
    proceed.hidden = false;
    proceed.focus({ preventScroll: true });
  }, delay);
}
document.querySelector('#candle').addEventListener('click', blowCandle);
document.querySelector('#blow-candle').addEventListener('click', blowCandle);
document.querySelector('#wish-status').textContent = archive.cake.invitation;

function displayPhoto() {
  const photo = currentPhotos[currentIndex];
  lightboxFallback.hidden = true;
  lightboxImage.hidden = false;
  lightboxImage.alt = photo.alt;
  lightboxImage.src = photo.src;
  const isFinal = currentPhotos.length === 1;
  document.querySelector('#lightbox-title').textContent = isFinal ? 'Just us' : `r${currentIndex + 1}.jpg`;
  document.querySelector('#lightbox-count').textContent = isFinal ? 'The final photograph' : `${currentIndex + 1} / ${currentPhotos.length}`;
  previousButton.disabled = isFinal;
  nextButton.disabled = isFinal;
}

function openPhoto(photos, index, button) {
  currentPhotos = photos;
  currentIndex = index;
  returnFocus = button;
  displayPhoto();
  dialog.showModal();
  playEffect('click');
  document.body.classList.add('lightbox-open');
  document.querySelector('#close-lightbox').focus();
}

function movePhoto(direction) {
  if (currentPhotos.length < 2) return;
  playEffect('click');
  currentIndex = (currentIndex + direction + currentPhotos.length) % currentPhotos.length;
  displayPhoto();
}

lightboxImage.addEventListener('error', () => {
  lightboxImage.hidden = true;
  lightboxFallback.hidden = false;
});
previousButton.addEventListener('click', () => movePhoto(-1));
nextButton.addEventListener('click', () => movePhoto(1));
document.querySelector('#close-lightbox').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog || event.target.classList.contains('lightbox-image-wrap')) dialog.close();
});
dialog.addEventListener('keydown', event => {
  if (event.key === 'Tab') {
    const controls = [...dialog.querySelectorAll('button:not(:disabled)')];
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }
  if (currentPhotos.length < 2) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    movePhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
dialog.addEventListener('close', () => {
  playEffect('close');
  document.body.classList.remove('lightbox-open');
  lightboxImage.removeAttribute('src');
  returnFocus?.focus({ preventScroll: true });
});
