# My Digital Garden

A personal website and digital knowledge garden built with Astro. The site serves as a living record of what I'm reading, listening to, and thinking — connecting books, podcasts, articles, social media saves, and personal notes through shared themes.

## Tech Stack

- **Astro** - Static site generator, primary framework
- **React** - Used sparingly, only where interactivity requires it
- **JavaScript** - Primary language
- **Obsidian** - Local vault used for writing and managing all content; files sync to this repo via iCloud and Obsidian Git
- **Telegram Bot + Claude API** - Capture pipeline for adding content on the go
- **Netlify / GitHub Pages** - Hosting

## Development

```
npm run dev        # Start development server at localhost:4321
npm run build      # Production build
npm run preview    # Preview production build locally
```

Content lives in `src/content/`. The Obsidian vault and this GitHub repo are the same thing accessed via two interfaces — the Obsidian Git plugin commits on a regular schedule. Avoid editing the same file in both places simultaneously to prevent merge conflicts.

## Content Collections

All content is stored as markdown files with YAML frontmatter. Every item supports multiple themes, enabling cross-collection filtering.

- **Books** - Books I've read or am reading, with cover artwork, author, rating, and notes
- **Podcasts** - Episodes I've listened to, with show artwork, host, episode link, and notes
- **Articles** - Blog posts and long-form writing I've read and want to reference
- **Social Saves** - LinkedIn and X/Twitter posts I've bookmarked, with author, platform, and captured text
- **Notes** - Personal reflections, half-formed thoughts, and observations — can be standalone or linked to a specific book, podcast, or article

## Frontmatter Schema

Every content item should include the following fields where applicable:

```yaml
---
title: ""
type: book | podcast | article | social | note
status: draft | published
themes: []           # Array of theme tags — the primary way content is connected
date: YYYY-MM-DD
growth: seedling | budding | evergreen   # Maturity of my thinking on this item
# Type-specific fields:
author: ""           # Books, articles, social posts
host: ""             # Podcasts
artwork: ""          # URL or local path to cover/artwork image
link: ""             # External URL
platform: ""         # social saves: linkedin | twitter
relatedContent: []   # Wiki-style links to other items [[title]]
---
```

## Key Features

- **Themes** - Every content item is tagged with one or more themes. Theme pages aggregate all books, podcasts, articles, notes, and saves that share a theme, giving a cross-format view of my thinking on a topic
- **Backlinks** - Bidirectional linking between content items. If a note references a book, the book page shows that note as a backlink
- **Wiki-style links** - Internal links written as `[[content title]]` in markdown body text
- **Growth stages** - Each item is marked as seedling (just captured), budding (some notes added), or evergreen (well-developed thinking)
- **Draft system** - Items with `status: draft` are hidden from production builds but visible in local development. Use drafts for half-formed captures not yet ready to publish
- **Cross-collection theme pages** - Clicking a theme shows all content of every type tagged with that theme in one view

## Content Capture

Content is not manually typed into this repo. The capture pipeline works as follows:

1. **On the go (mobile)** - A Telegram bot connected to the Claude API accepts podcast URLs, book titles, article links, screenshots, or voice notes. It fetches metadata automatically (artwork, author, description) via relevant APIs (Spotify, Google Books, Podcast Index), suggests themes based on existing vault tags, and writes a formatted markdown file to the Obsidian vault
2. **Social posts** - Saved via a browser extension or screenshot sent to the Telegram bot. Claude extracts author, platform, post text, and date
3. **iCloud sync** - The Obsidian vault syncs to this GitHub repo via the Obsidian Git plugin, making captured content available for the Astro build

When adding content manually, follow the frontmatter schema above precisely. Always assign at least one theme.

## Themes

Themes are the connective tissue of the garden. They are lowercase, hyphenated strings defined in frontmatter. New themes can be created freely — there is no fixed taxonomy. Examples:

`epistemology`, `systems-thinking`, `habits`, `technology`, `creativity`, `health`, `economics`, `psychology`, `language`, `identity`

A `generate-topics.js` script reads all frontmatter and builds a theme index automatically at build time.

## Scripts

- `generate-topics.js` - Builds theme index from all content frontmatter
- `generate-backlinks.js` - Processes `[[wiki links]]` and builds bidirectional backlink map
- `generate-og-images.js` - Creates Open Graph images for social sharing

## Custom Components

- `src/components/garden/` - Garden-specific components: ThemeFilter, ContentCard, BacklinkPanel, GrowthBadge
- `src/components/mdx/` - Components available inside markdown content files

## Git Workflow

Three permanent branches with distinct roles:

- **`main`** — production branch. Netlify builds from here. Two sources of commits:
  - Obsidian Git plugin (content only) — commits directly to `main` on its automatic schedule
  - Merges from `develop` when a set of features is ready to ship
- **`develop`** — integration branch. All feature work lands here first. Merges to `main` at release points.
- **`feature/*`** — short-lived branches for individual features (e.g. `feature/books-module`). Branch from `develop`, merge back to `develop` when complete.

Never merge feature branches directly to `main`. Never let code changes go directly to `main` — only content commits from Obsidian and merges from `develop`.

## Content Guidelines

- **Notes are always welcome in draft form.** A seedling note with two sentences is better than no note at all
- **Themes over folders.** Don't rely on folder structure to organise content — use themes. The folder structure is flat by content type only
- **Link generously.** If a note relates to a book or podcast, add the wiki link. Backlinks are one of the most valuable parts of the garden
- **Artwork matters.** Every book, podcast, and article should have artwork or a cover image. The capture bot handles this automatically; if adding manually, source a clean image and store it in `public/images/`