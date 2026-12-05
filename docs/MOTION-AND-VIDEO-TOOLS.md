# Motion and video tools for Us & About

Reviewed 5 December 2026 against the repositories' own documentation. Three agents reviewed video tools, website/3D tools and the existing hero implementation. This is a suitability assessment; these repositories have not been installed or benchmarked locally.

## Recommended direction

Use lightweight CSS for the current website hero. Keep the approved collage, dimensions, typography and immediately usable actions. The local prototype adds a single 700ms paper-settling entrance after the image loads, with less movement on phones and no entrance animation under reduced motion. The Start a plan and Plan something actions also respect reduced motion when scrolling.

For video, keep the existing editable HyperFrames project and authorised narration. Borrow useful shot planning and visual direction from the repositories below instead of migrating the whole production pipeline. Real product demonstrations should continue to use complete actual website views with readable invitation and RSVP states.

| Repository | What it provides | Useful application here |
| --- | --- | --- |
| [Video Shotcraft](https://github.com/Vincentwei1021/video-shotcraft) | An agent-oriented Remotion workflow for real-page capture, shot planning, music, sound and frame review. | Best reference for a clearer real-UI explainer. Adapt its shot planning and pacing to our existing renderer. |
| [Lemo-Opuscar](https://github.com/lemomo-ai/lemo-opuscar) | Code-made film styles and demonstrations. | Best visual reference for a short postcard or printed-paper brand opening. Its stylised interface scenes are not evidence of real product behaviour. |
| [pixelfx](https://github.com/patch-gg/pixelfx) | JavaScript pixel effects, live Canvas and exported animation assets. | Optional brief RSVP celebration if its pixel style fits the artwork. Not needed for the hero entrance. |
| [Manim](https://github.com/ManimCommunity/manim) | Python-rendered explanatory animation. | Useful for a separate story about friends, distance and shared dates. Not a browser animation dependency. |
| [librosa](https://github.com/librosa/librosa) | Python audio/music analysis, including beats and onsets. | Analyse a music bed when beat-aligned cuts would improve a film. It does not generate video or narration. |
| [MCP for Blender](https://github.com/ahujasid/mcp-for-blender) | Agent control of installed Blender for scene creation and rendering. | Optional rendered 3D opener, reusable still or brand object. It is an authoring tool, not a component to embed in the site. |
| [React Three Rapier](https://github.com/pmndrs/react-three-rapier) | WASM physics for React Three Fiber scenes. | Reserve for an approved interactive 3D concept that needs collisions or dragging. Normal website entrances do not need a physics engine. |

The truncated React Three link is ambiguous: [React Three Fiber](https://github.com/pmndrs/react-three-fiber) is the React/Three.js renderer; Rapier adds physics to it. The truncated Lemo and Shotcraft URLs resolve to the repositories linked above. Blender's current repository is `mcp-for-blender`, formerly `blender-mcp`.

## Three useful film treatments

1. **Real-page explainer:** show choosing a friend, creating a private or open invitation, and the complete guest RSVP/calendar outcome. Retain the creator's voice and full-page framing. Use Shotcraft for pacing and shot references.
2. **Dublin postcard teaser:** a short printed-paper introduction using the existing pink, violet and cream artwork, followed by one real invitation and the website address. Lemo's [Silkscreen Travel Poster](https://github.com/lemomo-ai/lemo-opuscar/blob/main/styles/silkscreen-poster/STYLE.md) is a suitable visual reference.
3. **Founder documentary:** real Dublin outings, the creator's account of keeping friendships close, then the actual website outcome. Use real footage with permission and creator narration. Lemo's [City Symphony](https://github.com/lemomo-ai/lemo-opuscar/blob/main/styles/city-symphony/STYLE.md) is useful for montage ideas, but its prescribed narrator-free treatment should not replace the authorised narrated tour.

## Adoption notes

Shotcraft documents Apache-2.0 code/docs and separately licensed audio; Remotion has its own terms. Lemo has MIT code and CC BY-NC documentation with additional permission for making commercial/client films. Current Blender MCP versions use GPL-3.0-or-later; its README distinguishes earlier MIT releases. Preserve those distinctions if adopting code or assets. No new package, paid service or renderer is required for the implemented hero treatment.

For any future Canvas/WebGL feature, provide a static fallback, stop offscreen work and honour reduced motion in the animation code. [React Three Fiber's performance guidance](https://r3f.docs.pmnd.rs/advanced/scaling-performance) describes on-demand rendering and the battery implications of continuous rendering.

## Local verification

The production build and 80 existing tests pass. Browser review at desktop and 390px phone widths found no horizontal overflow. The desktop entrance was observed at its initial 10px/0.6-degree transform, with a 700ms duration and one iteration, then at its final identity transform. The phone uses the 6px-only animation. The reduced-motion CSS guard and explicit scroll preference are implemented; an operating-system reduced-motion toggle was not exercised in this browser session. The preview uses isolated local data, with three curated recommendations loading normally. The hero change was prepared and verified locally on 5 December 2026.
