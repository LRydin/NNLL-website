# NNLL website

Eleventy builds the Nordic Network of Living Labs website from Markdown. The five navigation tabs link to sections of the same page.

## Edit the site

Open the relevant file in GitHub or a text editor. For a new entry, copy an existing file in the same folder or start with the template below. Give the file a descriptive name ending in `.md`.

| File or folder | Content |
| --- | --- |
| `content/project.md` | Project introduction, research areas, and funding details |
| `content/updates/` | Workshops, exchange visits, conferences, and gatherings |
| `content/partners/` | Universities, living labs, and links to researcher profiles |
| `content/publications/` | Papers, reports, and conference contributions |
| `content/data/` | Dataset records, versions, licences, and access links |
| `content/about.md` | About section copy |

Each entry needs a title and a date. Write the date as `"YYYY-MM-DD"`. The dated lists show the newest entries first, with ten visible initially. The partner directory sorts entries alphabetically within Universities and Living labs. Use the Oxford comma in lists of three or more items.

```markdown
---
title: "Event title"
date: "YYYY-MM-DD"
kind: "Event type"
---

Write the event description here.
```

For a cover photo, upload it to `images/` and add `image` and `image_alt` to the header. You can also insert an image inside the text with `![Description](images/photo.jpg)`.

Use `link` for an event page, publisher page, or dataset landing page. Publication entries can also include `authors`, `venue`, `link_label`, and a separate `arxiv` link. Write the abstract below the header so it appears in the **Abstract** panel. Add researcher profiles as Markdown links in the relevant university’s file.

For a university logo, place the transparent file in `assets/logos/` and set `logo` to its filename. Use `logo_dark` for a dark-mode variant.

## Run locally

From the website folder, use Node.js 24 and pnpm 11.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open the local address printed by Eleventy. Run `pnpm build` to generate the static site in `dist/`.

## Publishing

GitHub Pages rebuilds after a push to `main`. Commit your Markdown files and any images to update the live site. The **Deploy NNLL website** workflow shows the build and deployment status in the repository’s Actions tab.

## Logo and abstract sources

The reusable project logo is [nnll-logo.svg](assets/nnll-logo.svg). The institutional logos are from [KTH](https://intra.kth.se/en/administration/kommunikation/varumarke/grafiskprofil/logotyp-1.845049), [NMBU](https://www.nmbu.no/om/designhandbok), [DTU](https://designguide.dtu.dk/logo), [UiO](https://www.uio.no/english/about/designmanual/profile-elements/logo/index.html), and [NordForsk](https://www.nordforsk.org/press-and-media). The respective institutions retain their rights to their marks.

The Nordic power system paper’s abstract is from [arXiv’s public-domain metadata](https://info.arxiv.org/help/api/tou.html).
