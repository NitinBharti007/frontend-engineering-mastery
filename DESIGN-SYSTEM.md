# Frontend Engineering Mastery — milestone 2

## Integrate into the existing Next.js project

Prerequisites: Next.js App Router, React 19, TypeScript, Tailwind CSS v4, `src/` directory, `@/*` alias, pnpm. This is a source overlay, not a complete repository. It intentionally does not include package.json or lockfiles.

1. From the existing project, run `git status`. Commit or back up your current changes before copying the files.
2. Install `pnpm add next-themes lucide-react clsx tailwind-merge`.
3. Extract this archive to a separate directory and copy its `src` contents into the existing project's `src`, preserving directories. Review the diff. It replaces `src/app/layout.tsx` and `src/app/globals.css`; merge any custom changes instead of overwriting them. Existing files with the same paths may also be replaced. The original starter homepage is not replaced.
4. Run `pnpm lint`, `pnpm exec tsc --noEmit`, `pnpm build`, then `pnpm dev`.
5. Open `http://localhost:3000/design-system`.

## Architecture

- `src/styles/tokens.css`: semantic palette, typefaces, layout sizes and shadows. Original V2 brand colors are retained; the warning badge text and input boundary have contrast-oriented adjustments.
- `src/app/globals.css`: Tailwind v4 mappings, base styles, focus, responsive editorial typography and reduced-motion handling.
- `src/components/providers/theme-provider.tsx`: light, dark and system mode, stored with next-themes; root HTML class avoids maintaining two CSS files.
- `src/components/theme-switcher.tsx`: mounted-safe theme controls.
- `src/components/ui`: native-button, panel, tag, progress, input and read-only code display primitives.
- `src/app/design-system`: working component gallery and a local interactive example. This route is not the final application shell.
- `src/lib/utils.ts`: class composition and Tailwind conflict resolution.

Use semantic utilities such as `bg-background`, `bg-card`, `text-foreground`, `text-muted-foreground`, `bg-primary`, `text-primary-foreground`, `border-border`. Avoid hardcoding theme-specific colors in new components. Palette swatches intentionally use literal colors. Use `font-serif` for editorial headings and `font-mono` for code.

The base tokens follow the shadcn/ui semantic convention. The primitives are custom React components, not generated shadcn components. Do not run an initializer that overwrites globals.css without reviewing its changes. Add and customize complex accessible components in the next milestone.

## Acceptance checklist

- All four commands succeed; no hydration warnings in browser console.
- Light and dark modes match the V2 palette; System follows OS appearance; selection persists on reload.
- At 320, 390, 768 and 1440 CSS px, no document-wide horizontal overflow; code can scroll locally.
- Keyboard Tab navigation exposes visible focus; all buttons work using keyboard.
- Complete step increments progress to 100%, then disables; Reset goes back to 0%; notes can be typed.
- Reduced-motion browser preference disables nonessential animation.

No backend, Fumadocs, authentication, executable code runner or homepage implementation in this milestone. The root shell and all production pages will be implemented next.

## Verification status

Source was prepared against the supplied V2 HTML prototype and syntax-checked in the authoring environment. npm registry access was unavailable there, so a real Next.js build, type-check against installed package types, runtime and cross-browser checks must be performed locally. The palette review is not a full accessibility audit.
