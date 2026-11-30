# Project: The Brotherhood Archive — Chapter 14

## Objective

Build a small, intimate, interactive birthday website for my younger brother, who is turning 14 on 1 December 2026.

The website should feel like a personal photographic archive curated by his older brother. It should evoke nostalgia, warmth and a slightly melancholic feeling while still celebrating his birthday.

Take inspiration from my previous birthday website:
https://github.com/JavanMyna/happy-birthday-bestie

However, this project should have its own distinct visual identity and should not simply replicate the previous website.

## Design Direction

Use a nostalgic, cinematic scrapbook aesthetic.

- Warm cream, muted olive green and charcoal colour palette.
- Elegant serif typography.
- Subtle film grain and paper textures.
- Polaroid-inspired photograph frames.
- Generous whitespace.
- Gentle fade-ins and smooth transitions.
- Minimal interface elements.
- Mobile-first responsive design.

Avoid excessively flashy animations, generic birthday decorations, Spotify Wrapped aesthetics and complicated game mechanics.

The photographs and music should carry the emotional experience.

## Available Assets

I will provide:

- Seven artful photographs of my younger brother.
- One meaningful photograph of both of us together.
- Background music: *Iqro'* by Raim Laode, which reminds me of a memory of him singing it during karaoke.
- A personal birthday letter that I will write myself.

I will handle EXIF metadata removal before providing the photographs.

Use placeholders for any assets that have not been provided. Do not download or redistribute copyrighted music automatically.

## Experience Flow

### 1. Landing Page

Display a minimal, cinematic opening screen.

Suggested content:

- Small date: `01.12.2026`
- Main title: `The Brotherhood Archive.`
- Subtitle: `A little collection of you, through my eyes.`
- Button: `Open the archive`
- Small note: `Headphones recommended ♫`

When the user clicks the button, begin playing the background music and smoothly transition into the experience.

### 2. Chapter 14

Introduce his birthday with a simple animated age transition:

`13 → 14`

Suggested accompanying text:

**Another chapter begins.**

*You're growing up so fast, lil bro.*

The animation should feel elegant rather than resembling an arcade game.

### 3. The Photographic Archive
titled "r1.jpg" until "r7.jpg" in pics/
Display the seven individual photographs of my brother.

Section title: **Seven Fragments of You**

- Present the photographs in an artful Polaroid-inspired arrangement.
- Use subtle rotations and staggered entrance animations.
- Preserve each photograph's original aspect ratio.
- Allow photographs to be tapped or clicked to view them in a lightbox.
- Ensure the photographs remain the primary visual focus.
- Do not generate fictional memories or captions.

Suggested closing caption:

*Little moments worth keeping.*

### 4. The Final Photograph
titled "us.jpg" in pics/

Reserve the photograph of both of us for the final section. Do not reveal it earlier.

Transition into a quieter, more intimate presentation with a darker background and warm typography.

Display the photograph prominently, followed by:

**Happy 14th birthday, lil bro.**

Below it, display my personal birthday letter.

Use a clearly marked placeholder for the letter until I provide the actual content. Do not generate the letter on my behalf.

End with a simple sign-off:

For he who strives, he for sure will get it. All the best for your upcoming competition! Gogo Ringo!!! 🔥🔥🔥
*— Big bro <.*

Optionally include a subtle replay button.

## Audio Behaviour
the music audio is located at audio/iqro.mp3

- Begin playback only after the user interacts with the opening button.
- Continue playing throughout the experience.
- Include an unobtrusive mute/unmute control.
- Handle unavailable audio gracefully.
- Do not implement beat synchronization or complex audio processing.

## Technical Requirements

- Vanilla HTML, CSS and JavaScript.
- No frameworks, backend, Firebase or database.
- No build step.
- Compatible with static hosting and GitHub Pages.
- Responsive on mobile and desktop.
- Optimise image loading without noticeably compromising image quality.
- Respect `prefers-reduced-motion`.
- Ensure accessible buttons, keyboard navigation and lightbox controls.
- Avoid unnecessary dependencies and tracking.
- Keep photographs, personal messages and music configurable.
- Do not publish or deploy personal assets without explicit approval.

## Scope Constraints

This is intentionally a small personal project. Prioritise emotional impact, visual polish and simplicity over feature complexity.

Do not implement:

- Authentication.
- Achievement systems.
- Game mechanics.
- Complicated navigation.
- Music synchronization.
- Excessive animations.
- Unnecessary abstractions.

## Implementation Instructions

1. Inspect the reference repository for reusable implementation patterns.
2. Establish a simple project structure.
3. Implement the four-section experience using placeholder assets where necessary.
4. Test responsiveness, navigation, audio behaviour and photo interactions.
5. Document how to replace the photographs, music and personal letter in the README.

The finished website should feel handmade, thoughtful and deeply personal rather than like a generic birthday website template.

**Core creative principle: A small collection of moments, preserved by an older brother for his younger brother.**