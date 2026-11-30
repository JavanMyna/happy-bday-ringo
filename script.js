'use strict';

const archive = window.ARCHIVE;
const scenes = [...document.querySelectorAll('.scene')];
const order = scenes.map(scene => scene.id);
const openButton = document.querySelector('#open-archive');
const music = document.querySelector('#music');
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
    if (button.closest('.scene') === activeScene && !button.hidden) showScene(button.dataset.next);
  });
});

function updateSound() {
  const audible = !music.paused && !music.muted;
  soundLabel.textContent = audible ? 'Sound on' : 'Sound off';
  soundButton.setAttribute('aria-label', audible ? 'Mute music' : 'Unmute or retry music');
  soundButton.setAttribute('aria-pressed', String(audible));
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
      ? 'Tap Sound off to start the music.'
      : 'Music is unavailable. The archive is still here.';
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
  if (music.paused || music.muted) {
    music.muted = false;
    playMusic();
  } else {
    music.muted = true;
    updateSound();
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
  // This call stays in the click handler: browsers require a user gesture.
  playMusic();
  soundControls.hidden = false;
  showScene('chapter');
});

document.querySelector('#replay').addEventListener('click', () => {
  if (activeScene.id !== 'ending' || transitioning) return;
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
  document.querySelector('#cake').classList.remove('wish-made');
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

// Begin buffering before the cover. Readiness is not a claim that the whole
// track has downloaded; playback can still buffer on a slow connection.
let loadingFinished = false;
const loadingTimer = setTimeout(() => finishLoading('The music is taking its time. You can still open your archive.'), 10000);
function finishLoading(note = '') {
  if (loadingFinished) return;
  loadingFinished = true;
  clearTimeout(loadingTimer);
  music.removeEventListener('canplay', musicReady);
  music.removeEventListener('error', musicFailed);
  document.querySelector('#loading').setAttribute('aria-busy', 'false');
  document.querySelector('#loading-note').textContent = note;
  showScene('cover');
}
function musicReady() { finishLoading(); }
function musicFailed() { finishLoading('The music could not load. Your archive is ready anyway.'); }
music.addEventListener('canplay', musicReady);
music.addEventListener('error', musicFailed);
document.querySelector('#skip-loading').addEventListener('click', () => finishLoading('No need to wait. Music can catch up when you open the archive.'));
music.src = archive.music.src;
music.load();
const firstPrint = new Image();
firstPrint.src = archive.photos[0].src;

function addIntroMessage(message) {
  const p = document.createElement('p');
  p.className = 'intro-line';
  p.textContent = message.text;
  document.querySelector('#intro-messages').append(p);
}

function finishIntro() {
  clearTimeout(introTimer);
  timers.delete(introTimer);
  const messages = document.querySelector('#intro-messages');
  messages.replaceChildren();
  if (reducedMotion.matches) archive.intro.forEach(addIntroMessage);
  else addIntroMessage(archive.intro[archive.intro.length - 1]);
  document.querySelector('#chapter').classList.add('intro-complete');
  document.querySelector('#age-transition').hidden = false;
  document.querySelector('#intro-ending').hidden = false;
  document.querySelector('#skip-intro').hidden = true;
  document.querySelector('[data-next="fragments"]').hidden = false;
  introComplete = true;
  // Skipping must not leave focus on a newly hidden control.
  if (document.activeElement.id === 'skip-intro') document.querySelector('[data-next="fragments"]').focus();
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
  if (activeScene.id === 'chapter' && !transitioning && !introComplete) finishIntro();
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
  activeScene.classList.add('wish-made');
  document.querySelector('#candle').disabled = true;
  document.querySelector('#blow-candle').hidden = true;
  document.querySelector('#wish-status').textContent = archive.cake.celebration;
  const proceed = document.querySelector('[data-next="final"]');
  proceed.hidden = false;
  proceed.focus({ preventScroll: true });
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
  document.body.classList.add('lightbox-open');
  document.querySelector('#close-lightbox').focus();
}

function movePhoto(direction) {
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
  document.body.classList.remove('lightbox-open');
  lightboxImage.removeAttribute('src');
  returnFocus?.focus({ preventScroll: true });
});
