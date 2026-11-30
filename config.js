/* All paths are relative to index.html. Keep personal text as plain text. */
window.ARCHIVE = {
  coverPhoto: { src: 'pics/mikomita.jpg', alt: 'Our two black-and-white cats curled up together on a chair' },
  photos: [
    { src: 'pics/r1.jpg', alt: 'Ringo, photograph 1' },
    { src: 'pics/r2.jpg', alt: 'Ringo, photograph 2' },
    { src: 'pics/r3.jpg', alt: 'Ringo, photograph 3' },
    { src: 'pics/r4.jpg', alt: 'Ringo, photograph 4' },
    { src: 'pics/r5.jpg', alt: 'Ringo, photograph 5' },
    { src: 'pics/r6.jpg', alt: 'Ringo, photograph 6' },
    { src: 'pics/r7.jpg', alt: 'Ringo, photograph 7' }
  ],
  finalPhoto: { src: 'pics/us.jpg', alt: 'Ringo and his older brother together' },
  music: { src: 'audio/iqro.mp3', title: "Iqro’ — Raim Laode", volume: 0.45 },
  sounds: {
    click: { src: 'audio/clickMouse.mp3', volume: 0.18 },
    blow: { src: 'audio/candleBlow.mp3', volume: 0.28 },
    close: { src: 'audio/bookClose.mp3', volume: 0.22 },
    pop: { src: 'audio/pop.mp3', volume: 0.18 }
  },
  // The five pauses total 12.2 seconds. The recipient can skip or linger.
  intro: [
    { text: 'A little pause, just for you.', duration: 2000 },
    { text: 'Today, 01 December 2026…', duration: 2200 },
    { text: 'Thirteen becomes fourteen.', duration: 2800, age: true },
    { text: 'Happy birthday, lil bro.', duration: 2200 },
    { text: 'Another chapter begins.', duration: 3000 }
  ],
  cake: {
    invitation: 'A wish, a breath, a brand-new chapter.',
    celebration: 'Happy birthday, Ringo. Keep that wish close.'
  },
  // Blank lines separate paragraphs. Keep the letter as plain text.
  letter: `It's been quite a year, huh?

Thank you, really, for being a part of my life. You're definitely the most awesome brother ever.

For all the things you've achieved, I really am proud of you. I admire your passion to keep on improving yourself.

I really believe in you. All the best in achieving the things you've been wishing for! Your hard work won't be in vain.`
};
