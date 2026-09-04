# Theming & Editorial Styling

## Philosophy: The Verge Meets Retro Demoscene

DISK//MAG combines the visual punch and typographic precision of modern tech journalism (_The Verge_, _Wired_) with the underground cyber aesthetic of 1990s demoparty diskmags.

Key tenets:

1. **Uncompromising Legibility**: Article bodies use serif typography (`Merriweather`) with generous line-height (`1.85`) and optimal measure (`760px` max width).
2. **Editorial Impact**: Giant headlines (`clamp(2.6rem, 6vw, 4.2rem)`), bold section divisions with monospace kickers (`//`, `>`), and oversized pull quotes.
3. **Demoscene Atmosphere**: Accent borders, glowing status docks, and cybernetic HUD drawers without distracting motion in the reading flow.

---

## Full Markdown Support

| Element                       | Specification & Styling                                                                                     |
| :---------------------------- | :---------------------------------------------------------------------------------------------------------- |
| **Headings 1-6**              | Scaled hierarchy with custom kickers: `//` on H2, `>` on H3, uppercase mono on H4-H6.                       |
| **Blockquotes & Pull Quotes** | Oversized italic text with accent left bar, background tint, and `<cite>` attribution support.              |
| **Code Blocks**               | Terminal card design with top accent rule, syntax styling, custom horizontal scrollbar, and JetBrains Mono. |
| **Inline Code**               | Monospace pill badge with subtle border.                                                                    |
| **GFM Tables**                | Full-width data tables with uppercase mono headers, accent separator, and alternating row zebra striping.   |
| **Task Lists**                | Custom cybernetic checkboxes with accent-fill and checkmarks on completion.                                 |
| **Keyboard Badges**           | 3D tactile `<kbd>` keycaps with bottom shadow.                                                              |
| **Horizontal Rules**          | Multi-stop gradient rule centered with `// // //` demoscene glyphs.                                         |
| **Figures & Images**          | Responsive images with wide-bleed breakout on desktop and `[FIG]` caption tags.                             |
| **GFM Emojis**                | Full support for GitHub emoji shortcodes (e.g. `:rocket:`, `:fire:`, `:floppy_disk:`).                      |

---

## Dual Dark & Light Themes

Themes are switched via the `[THEME]` dock button or `appState.toggleTheme()`, and preferences are automatically persisted in `localStorage`.

### CSS Custom Property Tokens

| CSS Variable       | Dark Theme (`[data-theme="dark"]`)    | Light Theme (`[data-theme="light"]`)  |
| :----------------- | :------------------------------------ | :------------------------------------ |
| `--bg-color`       | `#0d0e12` (Cyber Dark)                | `#f8f9fa` (Warm Editorial Paper)      |
| `--text-primary`   | `#f3f4f6` (Crisp High-Contrast White) | `#111827` (Deep Charcoal Ink)         |
| `--text-secondary` | `#9da3af` (Muted Slate)               | `#4b5563` (Readable Graphite)         |
| `--accent`         | `#ff6b00` (Neon Amber)                | `#d64900` (Vivid Rust / Burnt Orange) |
| `--code-bg`        | `#14161d` (Terminal Night)            | `#edf0f5` (Slate Light)               |
| `--border-color`   | `#272a34`                             | `#d8dde6`                             |
| `--bar-bg`         | `rgba(13, 14, 18, 0.88)`              | `rgba(248, 249, 250, 0.88)`           |
| `--card-shadow`    | `0 8px 24px rgba(0,0,0,0.4)`          | `0 8px 24px rgba(0,0,0,0.08)`         |

All components, including the starfield canvas, terminal deck, status dock, and ToC HUD, react dynamically to theme switches.
