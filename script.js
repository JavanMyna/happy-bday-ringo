'use strict';

const archive = window.ARCHIVE;
const cover = document.querySelector('#cover');
const experience = document.querySelector('#experience');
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
let photosCreated = false;
let revealObserver;
let finalObserver;
let currentPhotos = [];
let currentIndex = 0;
let returnFocus;
let session = 0;

function updateSound() {
  const audible = !music.paused && !music.muted;
  soundLabel.textContent = audible ? 'Sound on' : 'Sound off';
  soundButton.setAttribute('aria-label', audible ? 'Mute music' : 'Play music');
  soundButton.setAttribute('aria-pressed', String(audible));
}

async function playMusic() {
  const thisSession = session;
  audioStatus.textContent = '';
  try {
    await music.play();
  } catch (error) {
    if (thisSession !== session) return;
    audioStatus.textContent = error.name === 'NotAllowedError'
      ? 'Tap Sound off to start the music.'
      : 'Music is unavailable. The archive is still here.';
  }
  updateSound();
}

music.volume = archive.music.volume;
soundButton.title = archive.music.title;
for (const event of ['play', 'pause', 'volumechange']) music.addEventListener(event, updateSound);
music.addEventListener('error', () => {
  if (!experience.hidden) audioStatus.textContent = 'Music is unavailable. The archive is still here.';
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
  if (typeof archive.letter === 'string' && archive.letter.trim()) {
    for (const paragraph of archive.letter.trim().split(/\n\s*\n/)) {
      const p = document.createElement('p');
      p.textContent = paragraph;
      letter.append(p);
    }
  } else {
    letter.classList.add('letter-placeholder');
    const label = document.createElement('strong');
    label.textContent = 'A letter from big bro';
    const note = document.createElement('p');
    note.textContent = '[Your personal birthday letter goes here.]';
    letter.append(label, note);
  }
}

function createPhotos() {
  archive.photos.forEach((photo, index) => {
    const figure = document.createElement('figure');
    figure.className = 'photo-card reveal';
    figure.append(createPhoto(photo, `r${index + 1}.jpg`, button => openPhoto(archive.photos, index, button)));
    document.querySelector('#photo-grid').append(figure);
  });
  renderLetter();
  photosCreated = true;
}

function revealFinalPhoto() {
  const container = document.querySelector('#final-photo');
  if (container.childElementCount) return;
  container.append(createPhoto(archive.finalPhoto, '', button => openPhoto([archive.finalPhoto], 0, button)));
}

function observeExperience() {
  if (!('IntersectionObserver' in window)) {
    revealFinalPhoto();
    return;
  }
  document.body.classList.add('motion-ready');
  revealObserver?.disconnect();
  revealObserver = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    }
  }, { threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach(element => revealObserver.observe(element));
  finalObserver?.disconnect();
  finalObserver = new IntersectionObserver(entries => {
    if (entries.some(entry => entry.isIntersecting)) {
      revealFinalPhoto();
      finalObserver.disconnect();
    }
  });
  finalObserver.observe(document.querySelector('#final'));
}

openButton.addEventListener('click', () => {
  session++;
  if (!music.getAttribute('src')) music.src = archive.music.src;
  playMusic();
  if (!photosCreated) createPhotos();
  cover.hidden = true;
  experience.hidden = false;
  soundControls.hidden = false;
  document.body.classList.add('started');
  window.scrollTo({ top: 0, behavior: 'instant' });
  document.querySelector('#chapter-title').focus({ preventScroll: true });
  observeExperience();
});

document.querySelector('#replay').addEventListener('click', () => {
  session++;
  music.pause();
  music.currentTime = 0;
  music.muted = false;
  audioStatus.textContent = '';
  revealObserver?.disconnect();
  finalObserver?.disconnect();
  document.body.classList.remove('started', 'motion-ready');
  document.querySelectorAll('.is-visible').forEach(element => element.classList.remove('is-visible'));
  experience.hidden = true;
  cover.hidden = false;
  soundControls.hidden = true;
  // Remove section fragments so reloads and subsequent opens start at the cover.
  if (location.hash) history.replaceState(null, '', location.pathname + location.search);
  window.scrollTo({ top: 0, behavior: 'instant' });
  openButton.focus({ preventScroll: true });
});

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
