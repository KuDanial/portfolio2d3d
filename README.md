# Danny's Portfolio

The portfolio of Tengku Ahmad Danial, a full stack developer and IT student from Kelantan, Malaysia.

**[View the live site](https://kudanial.github.io/portfolio2d3d/)**

It is a one-page site told as a single fall. An illustrated me sits in a chair in the sky, slips out when you scroll, tumbles past each section, and lands at the bottom.

![Four views of the site: the hero, the project cards, the experience route and the landing](docs/preview.jpg)

## Features

- A character that falls, changes pose and somersaults as you scroll, and goes back up when you scroll up
- An opening scene that plays while the page loads, and skips as soon as you scroll, tap or press a key
- A yo-yo you can drag in the opening scene, and that streams overhead during the fall
- A sky that goes from day to sunset to night on the way down
- Headline letters and project cards that react to the cursor
- Sound effects made in the browser, with a mute button in the menu
- Project cards that open for details
- A flight path through my experience and studies
- A small sneaker running game in the footer
- Layouts for phone, tablet and desktop
- A still version for visitors who prefer reduced motion

## Built with

Next.js 16, React 19, TypeScript, GSAP, Lenis and plain CSS. There is no database, and nothing to configure before running it.

## Set up and run

### 1. Install the requirements

- [Node.js](https://nodejs.org/) 20.9 or later, which includes npm
- [Git](https://git-scm.com/)

Check that both are ready:

```sh
node -v
git --version
```

### 2. Get the code

```sh
git clone https://github.com/KuDanial/portfolio2d3d.git
cd portfolio2d3d
```

### 3. Install the packages

```sh
npm ci
```

### 4. Start the site

```sh
npm run dev
```

Open http://127.0.0.1:3000 in your browser. Press `Ctrl + C` in the terminal to stop it.

## If something goes wrong

| Problem | Fix |
| --- | --- |
| PowerShell says running scripts is disabled | Use `npm.cmd` in place of `npm`, for example `npm.cmd run dev` |
| The page shows but nothing falls or moves | Your device is asking for reduced motion. On Windows, turn on **Settings > Accessibility > Visual effects > Animation effects**, then reload |
| Port 3000 is already in use | Run `npm run dev -- --port 3001` and open http://127.0.0.1:3001 |

## Commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the site for development |
| `npm run build` | Builds the finished site into `out/` |
| `npm run lint` | Checks the code style |
| `npm run typecheck` | Checks the TypeScript types |

## Where things are

```text
app/          Page, metadata and styles
components/   Hero, about, work, experience, contact and the falling character
content/      Text, links, projects, experience and awards
public/       Images, fonts and the resume
docs/         The preview image in this README
```

To update the content, edit `content/portfolio.ts`. The bio is in `components/about/about-section.tsx`.

## Publish

### GitHub Pages

`.github/workflows/deploy.yml` builds and publishes the site on every push to `main`.

Set it up once: in the repository, go to **Settings > Pages** and set **Source** to **GitHub Actions**. To publish again without a new commit, open the **Actions** tab, choose **Deploy to GitHub Pages** and select **Run workflow**.

The workflow works out the site address by itself, so the repository can have any name.

### Other hosts

- **Vercel:** import the repository and deploy with the default Next.js settings.
- **Any static host:** run `npm run build` and upload the contents of `out/`. If the site sits in a subfolder, set `NEXT_PUBLIC_BASE_PATH` to that folder first, for example `/portfolio`.

## Contact

- Email: [tengkuahmaddanial420@gmail.com](mailto:tengkuahmaddanial420@gmail.com)
- LinkedIn: [tengkuahmaddanial](https://www.linkedin.com/in/tengkuahmaddanial/)
- GitHub: [KuDanial](https://github.com/KuDanial)
