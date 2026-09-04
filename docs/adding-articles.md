# Authoring & Adding Articles to DISK//MAG

## Quick Start

Adding a new issue or article to DISK//MAG is now 100% self-contained within a single Markdown document:

1. **Create the Markdown Document**: Place your article in `static/issues/issueXX.md`.
2. **Include YAML Frontmatter**: Define metadata (`title`, `authors`, `created`, `category`, `labels`, `music`) at the top of the file.
3. **Compile Index**: `npm run issues:scan` automatically validates all frontmatter and generates `static/issues/index.json` (also triggered automatically on `npm run dev` and `npm run build`).

---

## Step 1: Create the Markdown File with Frontmatter

Create `static/issues/issue07.md`:

````markdown
---
id: '07'
title: 'NEURAL RASTERIZERS'
authors:
  - name: 'Vašek Lorenc'
    handle: 'valorcz'
created: '2026-04-01'
updated: '2026-04-05'
category: 'Graphics & Shaders'
labels:
  - 'neural-rendering'
  - 'webgl'
  - 'raymarching'
music: '01'
summary: 'Exploring modern neural radiance and rasterization techniques inside browser runtimes.'
---

# NEURAL RASTERIZERS

## The First Major Section

Article body goes here. You can use full **GitHub Flavored Markdown**.

### Granular Subsection

Technical details, equations, or lists:

- First point
- Second point with inline `code`

## Code & Data Analysis

```typescript
function renderScene(time: number) {
	requestAnimationFrame(renderScene);
}
```

| Component        | Status | Latency |
| :--------------- | :----- | :------ |
| Virtual Scroller | Active | 0.4ms   |
| Audio Visualizer | Synced | 1.1ms   |
````

### Frontmatter Schema

| Field                     | Type                | Required | Description                                                                     |
| :------------------------ | :------------------ | :------- | :------------------------------------------------------------------------------ |
| `authors` / `author`      | `Array` or `string` | **Yes**  | List of authors with `name` and optional `handle` / `nickname`.                 |
| `created` / `date`        | `string`            | **Yes**  | Publication date in `YYYY-MM-DD` or text format.                                |
| `id`                      | `string`            | No       | Issue route identifier (defaults to number in filename, e.g. `07`).             |
| `title`                   | `string`            | No       | Article title (defaults to the first `# Heading` in markdown).                  |
| `updated`                 | `string`            | No       | Revision or last update date.                                                   |
| `category`                | `string`            | No       | Editorial category badge (e.g. `Graphics & Demoscene`, `Application Security`). |
| `labels` / `tags`         | `Array<string>`     | No       | Topic tags rendered as hashtag chips.                                           |
| `music`                   | `string`            | No       | Soundtrack ID from `static/music/index.json` (e.g. `"01"`, `"02"`, `"03"`).     |
| `summary` / `description` | `string`            | No       | Short abstract or dek for index cards.                                          |

---

## Step 2: Automated Index Compilation

DISK//MAG generates `static/issues/index.json` directly from article frontmatter. Run:

```bash
# Scan frontmatter and rebuild catalog
npm run issues:scan
```

This step is automatically executed during `npm run dev`, `npm run build`, and `npm run prepare`.

---

---

## Step 3: Verify & Build

### Local Development

```bash
npm run dev
```

Navigate to `http://localhost:5173/`. Your new article will appear in the virtual drive selector immediately.

### Static Production Build

```bash
npm run build
```

The static builder invokes `entries()` in `src/routes/issue/[id]/+page.ts`, automatically generating the prerendered HTML page for your new issue.

### Verification Checklist

- Run `npm run lint:articles` to audit chunk sizing, heading hierarchy, unclosed code blocks, and emoji shortcodes.
- Run `npm run check` to ensure TypeScript types are valid.
- Test reading navigation using mouse wheel, touch, and keyboard keys.
- Notice the chapter marks along the top progress bar and the right vertical rail.
- Toggle between Dark and Light mode via the `[THEME]` dock button to verify contrast.
