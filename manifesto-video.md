# Video manifest — opening scroll film

| Item | Value |
|---|---|
| Purpose | Home page opening: the video scrubs with scroll inside `.cine` (440vh) |
| Source | `source/opening.mp4` (original, not modified) |
| Model | Higgsfield `kling3_0_turbo`, image-to-video, start image `source/key-frame.png` (`gpt_image_2_6`, high, 2K) |
| Requested | 8 s, 1080p, 16:9, no audio requested (file carries an AAC track; unused, frames only) |
| Actual | 1912×1080, 24 fps, 193 frames, 8.04 s, 9.2 MB |
| Frames | 160 WebP via `fatiar_frames.sh`: desktop 1920×1084 (6.5 MB), mobile 960 high (4.7 MB) |
| Poster / og:image | `site/assets/frames/desktop/f_0001.webp` |
| Credits | key frame 2 + video 16 |

## Script (3 thirds = 3 scroll moments)
1. Macro of the glowing phone on a wooden counter → "They searched for you. They found nothing."
2. Pull-back reveals counter, jars, brass bell, pendant lights → hours, menu, location, one-tap call
3. Settles on a warm small-shop interior, phone a small glow in the center → "Let your customers find you." + CTA

## Review
Checked frames 0 / 64 / 128 / 192: single continuous shot, no cuts, no people, no watermark, lighting consistent. Jar labels show faint pseudo-letters (tiny, blurred; accepted). Scrub tested in browser in both directions.

Prompts used: see `prompts-used.md`.
