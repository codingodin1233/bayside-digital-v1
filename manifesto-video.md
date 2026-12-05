# Video manifest — opening scroll film (v2)

| Item | Value |
|---|---|
| Purpose | Home page opening: the video scrubs with scroll inside `.cine` (420vh) |
| Source | `source/v2/opening-v2.mp4` (original, not modified) |
| Model | Higgsfield `kling_o3_flf` (Kling 3.0 Omni Frames), pro mode, 8 s, 16:9, sound off |
| Start / end frames | Gemini previews approved by Jam: `gemini imgae/image_2745f79.jpg` (start), `gemini imgae/image_b16bf413.jpg` (end) |
| Actual | 1948×1064, 24 fps, 193 frames, 8.04 s, 5.9 MB |
| Upscale | `source/v2/opening-v2-4k.mp4`: Higgsfield `bytedance_video_upscale`, 4k, standard, preset aigc, 3950×2160. Quoted 4 credits, **charged 6.43** (job `559bcdbb-01cd-4334-900a-6918b3b153d5`) |
| Frames | 193 WebP cut from the 4K file (lanczos): desktop 2560 wide q82 (6.8 MB), mobile 1280 wide q80 (2.6 MB) |
| Poster / og:image | `assets/frames/desktop/f_0193.webp` (finished site on the phone) |
| Credits | 10 (145.25 to 135.25), job `0caadcd0-bb94-4edb-a3a3-267d15f7b5b3`, 2026-12-05 |

## Script (3 scroll moments)
1. 0–36%: empty phone, blank UI pieces floating. Text: "Your customers look you up on their phone. Right now they find nothing."
2. 40–72%: lime edge sweep, pieces snap onto the screen. Text: "I build what they're looking for: hours, menu, map, one-tap call."
3. 78–100%: phone faces the camera, finished site, lime glow. Text: "Phone-first websites for local businesses. Built in Sariaya." + CTA.

## Review
Contact sheet checked every 24 frames. Single continuous shot, no text, no people, no watermark. The assembly in the middle is fast and slightly soft while the pieces move (accepted). Desktop draws the film 10% zoomed and shifted right, so the text card on the left never covers the phone. Portrait phones draw the whole phone in the top 60%.

Prompt used: see `prompts-used.md`.
