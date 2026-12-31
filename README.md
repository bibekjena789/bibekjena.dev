# Bibek Jena Portfolio

An editable React and Vite project. This version retains the original kiwi brand, light layout, opening animation and replay button, project filters, and mobile navigation. No backend, secrets, or environment file are required.

## Run locally

Install Node.js 22.12+ (Node 22 LTS recommended), extract the ZIP, and open the `bibekjena-react` folder in VS Code. In the terminal:

~~~sh
npm ci
npm run dev
~~~

Open the **Local** URL Vite prints. Use `npm test` for the data checks.

## Edit the project

| File or folder | What you can change |
| --- | --- |
| `src/data/profile.js` | Intro copy, experience, skills, and the three contact links |
| `src/data/projects.js` | Project descriptions, stacks, categories, and public links |
| `src/data/research.js` | The list of research proposals shown on the home and Research pages |
| `src/research/` | The residual correction page: text, equations, charts, and simulation |
| `src/components/` | One file per section: header, intro, hero, projects, experience, toolkit, contact, footer |
| `src/hooks/` | Media queries, motion settings (pause, reduced motion, intro), and scroll reveals |
| `src/styles/base.css` | Colour tokens, fonts, reset, and page width |
| `src/styles/components.css` | Layout and look of every section, plus responsive rules |
| `src/styles/motion.css` | Opening intro, page entrance, scroll reveals, and hover animation |
| `public/brand/` | Optimized versions of your logo used by the website |
| `original-assets/` | The unmodified original logo, kept outside the build |
| `index.html` | Page title and social/search metadata |

To add a project, copy the closest object in `projects.js`, give it a new ID, and use an existing group. Product cards accept `code`, `tone`, `art`, `links`, and optional `notes` (the options are listed at the top of `projects.js`). Tools/prototypes use the shorter card layout. The intro plays once per tab and can be replayed below the logo. The pause button and system reduced-motion preference suppress it.

## Research pages

`research.html` lists the proposals and `residual-correction.html` is the first one. The charts read `src/data/residual-correction.json`, which is already saved in the project. The website does not need the `reaserch_props/` folder: you can delete it before uploading. Keep a copy elsewhere, because `npm run research:sync` needs it to rebuild the data if the research changes.

To add a proposal, create its HTML file and entry script, add the file to `vite.config.js`, and add an entry to `src/data/research.js`.

## Production build and Netlify

~~~sh
npm run build
npm run preview
~~~

`dist/` is the production output. Serve it over HTTP rather than double-clicking the built HTML. The supplied `netlify.toml` uses Node 22, runs `npm run build`, and publishes `dist`. On your existing Netlify project, test on a deploy preview first. For a manual deploy, upload **only the built `dist` folder**. The public site and your existing private preview are not modified by running this project.
"# bibekjena.dev" 
