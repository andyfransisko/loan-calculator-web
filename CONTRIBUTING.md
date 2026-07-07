# Contributing

Thanks for your interest in improving the Loan EMI Calculator!

## Reporting issues

Open an issue on GitHub with:

- What you expected to happen and what actually happened
- Steps to reproduce (input values help a lot)
- Browser and OS if it looks like a rendering problem

## Making changes

1. Fork the repository and create a branch from `main`.
2. Install dependencies and start the dev server:

   ```bash
   npm install
   npm run dev
   ```

3. Make your changes. Please keep the existing code style (functional components, MUI `sx` styling).
4. Verify the production build still compiles:

   ```bash
   npm run build
   ```

5. Open a pull request with a short description of what changed and why.

## Guidelines

- Keep the app dependency-light — prefer what's already in the stack (React, MUI, Chart.js).
- Currency formatting goes through `formatCurrency` / `formatNumber` in `src/App.js`; don't hand-format amounts.
- Chart and accent colors are defined once in the `COLORS` object — reuse those rather than adding new hex values.
