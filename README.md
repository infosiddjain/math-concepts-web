# Math Concepts website

Next.js site for [Math Concepts](https://math-concepts-web.vercel.app): daily questions, everyday problem solvers, lessons, practice and calculators.

```sh
npm install
npm run dev      # http://localhost:3000
npm run lint
npm run build
```

## Contact form

The form, which the mobile app also links to, forwards messages to HubForm. Set `HUB_KEY` in `.env.local` for development and in the Vercel project's environment variables for production. Never commit it.

## Code shared with the app

These files are the same in both repositories. Change them in the app, run its tests, then copy them here:

`lib/calculators/*`, `lib/content/*`, `lib/format.ts`, `lib/everyday.ts`, `lib/daily.ts`
