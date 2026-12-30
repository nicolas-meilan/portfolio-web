# Portfolio web

![preview](docs/preview.jpg)

[Portfolio](https://nicolas-meilan.github.io/portfolio-web) · [CV (PDF)](https://nicolas-meilan.github.io/portfolio-web/Meilan-Nicolas-CV.pdf)

My portfolio in English and Spanish, with dark and light themes. The CV is a one-page PDF that every build prints from the site itself, also [without the photo](https://nicolas-meilan.github.io/portfolio-web/Meilan-Nicolas-CV-no-photo.pdf).

## Development

```sh
npm install
npm run dev
npm run build
```

`npm run build` also writes the CV to `dist/`, so it needs Google Chrome (`CHROME_PATH` sets another one). Pushing to `main` publishes the site on GitHub Pages.

## Where things are

- Texts of the site: `public/locales/en` and `public/locales/es`
- Texts of the CV: `src/components/Cv.astro`
- CV printing: `scripts/cv-pdf.mjs`

## Tools

- [Astro](https://astro.build)
- [Tailwind](https://tailwindcss.com)
- [i18next](https://www.i18next.com)
- [Icons](https://tabler.io/icons)

Originally based on the [midudev portfolio](https://github.com/midudev/porfolio.dev).
