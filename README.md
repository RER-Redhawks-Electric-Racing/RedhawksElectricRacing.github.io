# Redhawks Electric Racing website

The public website for Redhawks Electric Racing (RER), Seattle University's team in the ASNE Promoting Electric Propulsion (PEP) competition.

- **Live site:** published automatically by GitHub Pages from the `main` branch
- **Content editor:** `/admin` on the live site (for example `https://<org>.github.io/admin/`)

## Editing content (no code needed)

1. Open `/admin` on the live site and choose **Sign in with Token**.
2. Paste a GitHub personal access token that has **Contents: Read and write** access to this repository (see "Editor access" below).
3. Edit what you need and press **Save**. The site rebuilds and goes live in about a minute.

What's editable in the editor:

| Editor section | What it controls |
| --- | --- |
| Build log posts | Blog posts. The newest post is featured on the homepage. |
| Team and contact details | Team name, email, social links, race date and location, rules PDF |
| Homepage text and photos | Hero text, sponsor perks, team photo and text, build photo |
| The boat | Working name, intro, specs, "why we chose" card, cutaway step text |
| About the competition | Intro, scoring, the six rule cards |
| Roadmap schedule | Phase dates and milestones (statuses update automatically) |
| Sponsors and supporters | Sponsor logos and links, individual supporters |
| Team members | Names by group, faculty advisors |

The countdown, "days to go", roadmap statuses and the homepage "Now / Next milestones" card all update automatically from the dates.

### Writing a post

Use the template in the website guide: title, date, category, summary, cover photo with a description, short sections, and sources. Cite sources in the text as `[1]`, `[2]` and list them under **References** in the same order, in ASME format.

## Editor access

Each editor signs in with their own GitHub account:

1. The organization owner adds them to the GitHub organization with write access to this repository.
2. They create a fine-grained personal access token at GitHub → Settings → Developer settings → Personal access tokens, limited to this repository, with **Contents: Read and write**.
3. They paste it into **Sign in with Token** on `/admin`. Tokens expire, so they'll need a new one when it does.

If the organization requires approval for fine-grained tokens, an owner approves each new token in the organization's settings.

For a smoother sign-in later, the editor also supports "Sign in with GitHub" through a small free Cloudflare Worker (sveltia-cms-auth). That's optional.

## Changing the design or structure

Ask Claude with access to this repository, or edit the templates yourself:

```
src/
  index.njk                 Homepage
  roadmap.njk               Roadmap page
  blog/index.njk            Blog list
  blog/posts/*.md           Posts
  _data/*.json              All editable content
  _includes/layouts/        Page and post layouts
  _includes/partials/       Header, footer, cutaway and wave drawings
  assets/css/site.css       Styles (colors at the top)
  assets/js/site.js         Countdown, hero motion, scroll cutaway, live schedule
  admin/                    Content editor (config.yml lists the editable fields)
```

Run it locally:

```
npm install
npm start        # preview at http://localhost:8080
```

## Publishing setup (one time)

1. Create the repository in the team's GitHub organization and push this code to `main`.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. In `src/admin/config.yml`, replace `OWNER/REPO` with the organization and repository name.
4. Push. The **Build and publish the website** action deploys the site.

Naming the repository `<org>.github.io` gives the cleanest address. Any other name works too; the site then lives at `https://<org>.github.io/<repo>/`.

## Handing over to the university

Add the official university account as an owner of the GitHub organization. Nothing else needs to move.

## Team PIN lock (while the site is a draft)

Every page is encrypted with a team PIN when the site builds, so visitors see a lock screen until they enter it. The editor at `/admin` isn't locked, because it already needs a GitHub sign-in.

- **Set or change the PIN:** Settings → Secrets and variables → Actions → Secrets → `SITE_PIN`. Then re-run the latest build under the Actions tab. Use 6 or more digits, or a short phrase.
- **Launch publicly:** Settings → Secrets and variables → Actions → Variables → add `SITE_LOCKED` with the value `false`, then re-run the build.
- If `SITE_PIN` is missing, the build stops on purpose rather than publishing an unlocked site.
- The lock screen design lives in `lock/lock-template.html`.

Limits: this hides the finished pages, not the repository. While the repository is public, the text and images in `src/` can still be read on GitHub.
