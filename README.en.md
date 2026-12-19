[Español](README.md) · **English**

# Portfolio MGC

[![Manuel González Caballero · Java · Spring Boot · Angular · Sevilla](docs/images/mgc-social.jpg)](https://manuelgnz05.github.io/portfolio-mgc/en/)

[![Latest release](https://img.shields.io/github/v/release/Manuelgnz05/portfolio-mgc?color=596c3c&label=release)](https://github.com/Manuelgnz05/portfolio-mgc/releases/latest)
[![Tests and deployment](https://github.com/Manuelgnz05/portfolio-mgc/actions/workflows/astro.yml/badge.svg?branch=main)](https://github.com/Manuelgnz05/portfolio-mgc/actions/workflows/astro.yml)
![Astro](https://img.shields.io/badge/Astro-222820?logo=astro&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-222820?logo=typescript&logoColor=white)
![Playwright](https://img.shields.io/badge/Playwright-596c3c)
![GitHub Actions](https://img.shields.io/badge/GitHub_Actions-222820?logo=githubactions&logoColor=white)

**I’m looking for my first web development role.** I’m Manuel González Caballero, a second-year web development student in Seville. During a one-month internship at NTT DATA, I built business logic in Java and UI components in Angular. I’m particularly interested in building and testing APIs with Spring Boot.

[**Visit portfolio**](https://manuelgnz05.github.io/portfolio-mgc/en/) · [Recruiter overview](https://manuelgnz05.github.io/portfolio-mgc/en/recruiter/) · [English CV](https://manuelgnz05.github.io/portfolio-mgc/CV-EN.pdf) · [Contact](https://manuelgnz05.github.io/portfolio-mgc/en/#contacto) · [Changelog](CHANGELOG.md)

## Desktop and mobile

<table>
  <tr>
    <td width="77%" valign="top"><a href="docs/images/portfolio-en.webp"><img src="docs/images/portfolio-en.webp" width="100%" alt="English desktop homepage"></a></td>
    <td width="23%" valign="top"><a href="docs/images/mobile-en.webp"><img src="docs/images/mobile-en.webp" width="100%" alt="English mobile homepage"></a></td>
  </tr>
</table>

Actual Chrome screenshots captured with Playwright. Select an image to view it at full size.

## Selected projects

| Project | What to explore |
| --- | --- |
| [PalCole](https://manuelgnz05.github.io/portfolio-mgc/en/projects/palcole/#case-study) | How we handled two buyers trying to reserve the same textbook and what the JUnit test verifies. |
| [Portfolio MGC](https://manuelgnz05.github.io/portfolio-mgc/en/projects/portfolio/) | Bilingual layouts with Astro and TypeScript, visual tests and deployment to GitHub Pages. |
| [API marketplace](https://manuelgnz05.github.io/portfolio-mgc/en/projects/tfg/) | Final project in the design phase. Seven services, independent data stores and three request scenarios. |

[How I work](https://manuelgnz05.github.io/portfolio-mgc/en/#metodo) · [Technical highlights](https://manuelgnz05.github.io/portfolio-mgc/en/#logros) · [Stable version 1.0.0](https://github.com/Manuelgnz05/portfolio-mgc/releases/tag/v1.0.0)

## Local development

Use Node.js 22.23.4 or newer and npm. GitHub Actions runs on Node.js 24.

~~~sh
npm ci
npm run dev
~~~

To test the production build in another terminal, run

~~~sh
npm run build
npm run preview
~~~

## Testing and maintenance

Pull requests targeting `main` run the build, privacy checks, Playwright, axe-core and Lighthouse. Only `main` deploys to Pages. Dependabot checks npm and GitHub Actions every Monday and proposes updates through pull requests.

<details>
<summary><strong>Technical guide and configuration</strong></summary>

### Structure and content

- `src/pages/index.astro` sets the section order. The Spanish and English pages use the same Astro components.
- `src/layouts/Layout.astro` defines metadata, colours, typography and shared styles. `src/components/Pair.astro` reserves space for the longer translation and exposes only the active language to readers.
- `src/data/perfil.json` holds contact details, availability, education, languages, work experience, skills and approved CV identifiers. `src/data/profile.mjs` prepares shared profile text. An empty certification list hides that section.
- `src/data/proyectos.json` describes PalCole and Portfolio MGC. The final project has a separate section in `src/components/Proyectos.astro`. Tests check all three titles and their allowed links in both languages.
- `public/` holds the monogram, portrait and static assets. Technology icons from [Devicon](https://github.com/devicons/devicon) are included with their MIT licence in `src/components/icons.ts`.

### Project pages and navigation

Both languages have individual case studies under `projects/{palcole,portfolio,tfg}/`. The API marketplace is a design proposal. Its diagrams show service boundaries, independent storage and the request flow.

PalCole includes eight screenshots of the original applications in `public/palcole/`, four per device type. They use test data, AI-generated product images and the admin panel in development mode. Keep the filenames when updating them and check for personal information. The gallery supports thumbnails, keyboard navigation, swiping, zoom and full screen.

Ctrl + K or ⌘ + K opens quick navigation. The language switch links to the active homepage section. On the first visit to the bare root, browsers with English as their primary language open the English page. Spanish is the default for other languages. Explicit choices are stored in `mgc-lang`. Direct project and section links preserve their language.

The site respects reduced motion preferences. Arrow keys, Home and End navigate architecture diagrams. After the first visit, a service worker displays a localised recovery page if navigation fails offline. It does not store messages, documents or browsing history.

### Recruiter overview and CVs

The recruiter pages at `recruiter/` and `en/recruiter/` summarise experience, projects, education, languages and contact details. Technical highlights link to public evidence. Skills link to documented examples. LinkedIn and WhatsApp previews use the page’s Open Graph image.

The homepage and recruiter overview offer locally generated PNG codes. [Portfolio QR](https://manuelgnz05.github.io/portfolio-mgc/qr-home-en.png) · [Recruiter QR](https://manuelgnz05.github.io/portfolio-mgc/qr-recruiter-en.png)

Downloads and previews use the reviewed files in `cv/`. Before replacing a PDF, check the language, internship duration and contact information. Update the matching identifier in `src/data/perfil.json` with `git hash-object cv/CV-ES.pdf` or `git hash-object cv/CV-EN.pdf`. The build stops on a mismatch. The print layout is generated from the homepage in the selected language.

### Contact and privacy

FormSubmit is the default provider and requires initial email activation. Visitors can also open a draft in their email app. Tests intercept requests and never send messages. The `_gotcha` field traps automated submissions.

Two optional public Actions variables are supported. `PUBLIC_CONTACT_URL` accepts an activated Formspree endpoint. `PUBLIC_GOATCOUNTER_SITE` enables GoatCounter for page views and CV download counts by language. The counter ignores form content and is disabled by default, including when Do Not Track or Global Privacy Control is enabled. Restrict dashboard access for private statistics. Keep secrets out of public variables.

The postbuild step runs `tests/privacy.mjs` on HTML, public file types, image metadata and approved CVs. Install Poppler to scan PDF text locally with `pdftotext`. CI requires it. Review new images and documents manually as well.

### Build and deployment

GitHub Actions publishes from `main` on push, manual dispatch or a daily schedule at 04:27 UTC. Serve the site at `/portfolio-mgc/` by default. Local development and builds use `media.mjs` to prepare responsive images and social cards with Sharp. The browser tests generate real screenshots in Chrome.

`sync.mjs` reads public commit activity only for PalCole, Portfolio MGC and the final project documentation. It writes dates and links to a temporary JSON file. When a request fails, the project text stays visible without a date. Design milestones are maintained manually.

`tests/portfolio.mjs` compares six viewport widths, checks navigation, the viewer, project selection, share links, the three API scenarios and single-page A4 printing. Broken internal links block publication. External failures generate warnings. The axe-core audit checks 11 pages in both themes and tests mobile and desktop widths. Automated testing complements manual screen reader checks.

Lighthouse requires performance of at least 85 and accessibility of at least 95 on each HTML page, including the 404. The Actions summary reports the results and `metrics.json` contains homepage scores. The `portfolio-reports` artifact retains reports and screenshots for 14 days.

[Weekly external links](https://github.com/Manuelgnz05/portfolio-mgc/actions/workflows/links.yml) checks sitemap links on Mondays at 07:17 UTC. It retries failed HEAD requests with GET. Confirmed 404 or 410 responses fail this separate check. Temporary failures, blocked requests and rate limits are flagged in the 30-day report.

### Custom domain

The default sitemap is at `/portfolio-mgc/sitemap.xml`. The project-level robots file is served below the project path. A host-wide policy belongs at the domain root. To use a custom domain, configure Pages and DNS first. Then set `MGC_SITE_URL` to the HTTPS origin without a subpath and run the workflow on `main`. The build adapts its base path, sitemap and robots file. The variable does not register a domain or change DNS.

</details>
