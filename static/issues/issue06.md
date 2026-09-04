---
id: "06"
title: "AUTHORING & EXTENDING // ADDING DISKMAG ARTICLES"
authors:
  - name: "Vašek Lorenc"
    handle: "valorcz"
created: "2026-03-01"
updated: "2026-03-04"
category: "Engineering & Pipeline"
labels:
  - "svelte5"
  - "diskmag"
  - "markdown"
  - "frontmatter"
  - "virtual-scroller"
music: "03"
summary: "Technical guide on authoring diskmag issues, frontmatter metadata, and the virtualization pipeline."
---

# AUTHORING & EXTENDING: ADDING DISKMAG ARTICLES

Welcome to the **DISK//MAG** content pipeline. This guide details how articles are structured, parsed, virtualized, and rendered inside this retro-modern publication platform. :floppy_disk: :sparkles:

> "The demoscene taught us that constraints breed artistry. Web engineering taught us that performance is respect for the reader."
> <cite>DISK//MAG Editorial Manifesto</cite>

---

## The Article Architecture

Every article in DISK//MAG is a standalone GitHub Flavored Markdown document residing in `static/issues/`. The rendering pipeline merges 90s disk magazine ergonomics with contemporary editorial typography inspired by modern tech publications.

### How Content is Processed

When an issue loads, the system performs a multi-stage compilation:

1. **Markdown Parsing**: `marked` transforms the raw markdown into semantic HTML.
2. **Emoji Shortcodes**: `marked-emoji` + `gemoji` translate tokens like `:rocket:` into :rocket: and `:zap:` into :zap:.
3. **Chunk Splitting**: Content is split into chunks at each `<h1>` and `<h2>` boundary using regex `(?=<h[1-2])`.
4. **Virtual Scroller Integration**: Only visible chunks are kept in the DOM, keeping rendering performance at locked 60 FPS.
5. **Table of Contents Generation**: All heading tags are indexed into the HUD drawer for instant navigation.

---

## Step-by-Step: Adding Your Issue

Adding a new issue to the diskmag takes less than two minutes.

### Step 1: Create the Markdown Document

Save your new file under `static/issues/issueXX.md`. For example:

```markdown
# 07 // NEURAL RASTERIZERS
## The Demoparty Renaissance
In this issue, we explore modern GPU compute shaders...

### 01. Vector Transformations
Matrices and perspective projections...
```

### Step 2: Register in the Disk Index

Open `static/issues/index.json` and append your article metadata:

```json
{
  "id": "06",
  "title": "AUTHORING & EXTENDING",
  "file": "issues/issue06.md",
  "date": "MAR 2026"
}
```

### Step 3: Build or Preview

Run `npm run build` or `npm run dev`. SvelteKit's prerender engine automatically discovers every entry in `index.json` via the `entries()` export:

```typescript
// src/routes/issue/[id]/+page.ts
export function entries() {
    return issueIndex.map((issue: any) => ({
        id: issue.id
    }));
}
```

---

## Markdown Capabilities Matrix

DISK//MAG supports the complete spectrum of modern markdown extensions:

| Feature | Syntax Example | Render Output | Status |
| :--- | :--- | :--- | :--- |
| **Section Kickers** | `## Header Title` | Styled heading with `//` accent marker | :white_check_mark: Native |
| **Subheadings** | `### Subsection` | Styled heading with `>` chevron marker | :white_check_mark: Native |
| **Emoji Codes** | `:fire: :rocket:` | :fire: :rocket: | :white_check_mark: Supported |
| **Pull Quotes** | `> "Quote text..."` | Verge-style oversized pull quote card | :white_check_mark: Styled |
| **Task Lists** | `- [x] Complete` | Interactive custom-styled checkboxes | :white_check_mark: GFM Spec |
| **Code Terminals** | `\`\`\`typescript` | Cyberpunk code cards with contrast borders | :white_check_mark: Syntax |
| **Key Badges** | `<kbd>Esc</kbd>` | 3D tactile keyboard keycap | :white_check_mark: Styled |

---

## Editorial Checklist

Before shipping an issue onto the virtual disk, verify the following checklist:

- [x] Title heading `#` defined at the very top of the markdown file
- [x] Section headings `##` used for major topic shifts (powers the ToC index)
- [x] Sub-headings `###` used for granular technical subsections
- [x] Tables properly formatted with alignment colons (`:---`, `---:`)
- [x] Code snippets tagged with their respective language syntax
- [x] Registered in `static/issues/index.json` with matching ID and path
- [ ] Proofread in both **Dark Mode** (<kbd>☾</kbd>) and **Light Mode** (<kbd>☼</kbd>)

---

## Navigation Controls Quick Reference

Readers can navigate issues using any input modality:

* <kbd>↑</kbd> / <kbd>↓</kbd> or <kbd>J</kbd> / <kbd>K</kbd>: Continuous smooth scroll
* <kbd>PgUp</kbd> / <kbd>PgDn</kbd> or <kbd>Space</kbd>: Page-at-a-time jumps
* <kbd>Mouse Wheel</kbd> or <kbd>Trackpad</kbd>: Friction-damped kinetic scrolling
* <kbd>Touch Drag</kbd>: Natural momentum swiping
* <kbd>Right Scroll Track</kbd>: Direct percentage scrubbing
* <kbd>T</kbd> or <kbd>Esc</kbd>: Open/close Table of Contents HUD
* <kbd>Backspace</kbd>: Return to Disk Index menu
