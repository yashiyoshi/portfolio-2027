# Portfolio 2027

Yassir Utara's portfolio. Next.js, Tailwind CSS and [Keystatic](https://keystatic.com).

## Updating the site

1. Run `npm install` (first time only), then `npm run dev`.
2. Open <http://localhost:3000/keystatic>, change something and press **Save**.
3. Refresh <http://localhost:3000> to see it.

Saving writes to the files in `content/` and `public/images/`. The live site changes once those files are committed and deployed. Editing directly on the live site needs Keystatic's GitHub mode, which isn't set up yet; see `.env.example`.

| To change | Go to |
|---|---|
| Name, greeting, titles, offer, buttons, availability, positions, "Now" line | Profile |
| The logos on the landing page keyboard | Tools and logos |
| The cats on the landing page, their names, looks and what they say, and the cat directory link | Cats |
| The intro text | About |
| The scrolling row of brand logos and what each one is | Worked with |
| What you offer clients and its icons (hide one by unticking Published) | Services |
| The row of keys between Services and Experience | How I work |
| Jobs and their number tiles (sorted by date for you) | Experience |
| Projects and their case studies (hide one by unticking Published) | Projects |
| Email, social links, contact text, form messages | Contact |
| Page title, description, preview image, footer | Site settings |

## Contact form

Messages are sent with [Resend](https://resend.com) to the email in Contact. Copy `.env.example` to `.env.local`, fill in the two contact form values and restart. On the live site, the form stays hidden until both are set.

## Commands

| Command | Does |
|---|---|
| `npm run dev` | Runs the site and the editor |
| `npm run build` | Makes the production build |
| `npm run typecheck` / `npm run lint` | Checks the code |
