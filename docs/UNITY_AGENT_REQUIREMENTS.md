# Unity work: agent requirements

Use these defaults when an agent works in a Unity project. The project's own `AGENTS.md`, pinned Unity version and established build scripts take precedence for project-specific details.

## Use the project's workflow

- Identify the active Unity project. A repository may also contain an older engine prototype or reference implementation.
- Use the project's pinned Unity editor and existing scripts for setup, compilation, checks and platform builds. Prefer a small project-specific check over a second test framework when it already covers the behavior.
- Run the project's doctor or equivalent before platform builds. Verify the actual platform modules as well: Unity Hub may place `PlaybackEngines` beside `Unity.app`, rather than inside `Unity.app/Contents`. If the project doctor checks a different layout, treat that as a check-script issue, not proof the module is absent.
- Load the scoped Unity Codex skill for relevant work. Install the Unity-maintained Codex plugin only with the user's authorization, as required by Unity's CLI setup.

## Keep work focused and outputs useful

- Search relevant source and settings with targeted file paths. Avoid recursive reads of Unity `Library`, `Temp`, `Logs`, `Obj` and generated build directories.
- Keep full build logs local. Report the final result and only the bounded compiler diagnostics or relevant failure excerpt.
- Preserve editor, package and scripting pins. Add packages or test frameworks only when the requested feature needs them and the project does not already cover the behavior.
- For mobile checks, verify the requested platform module before building. Do not accept platform license terms automatically; ask the user if installation requires acceptance.
- A successful editor compile or deterministic model check does not establish launcher-icon appearance, device behavior, signing readiness or store readiness. Report which checks actually ran.

## Create assets locally

- Prefer Blender for editable 3D meshes, rigs and motion; Krita for painted textures and frame sequences; Inkscape for scalable UI artwork; and Material Maker for procedural Unity-ready materials.
- Keep source files beside reproducible export settings. Use Blender background scripts and Krita exports for repeatable batches; use resvg for SVG-to-raster CLI exports on this Mac because direct Inkscape CLI startup aborts during macOS GTK application registration.
- Use Codex for the brief, asset constraints, small scripts and review criteria. Keep visual iteration in the local authoring apps and verify exported assets in the target Unity renderer.
