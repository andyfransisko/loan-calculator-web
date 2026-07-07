# Loan EMI Calculator

A clean, modern web app for calculating loan EMIs (Equated Monthly Installments). Enter a loan amount, interest rate, and tenure to instantly see your monthly payment, total interest, and a principal-vs-interest breakdown chart.

![Loan EMI Calculator screenshot](docs/screenshot.png)

## Features

- 💵 **Instant EMI calculation** - monthly payment, total interest, and total payable, updated live as you type or drag
- 🎚️ **Synced inputs** - every value can be set with a text field or a slider
- 🍩 **Visual breakdown** - doughnut chart of principal vs. total interest with a colorblind-safe palette
- 💾 **Persistent inputs** - your last values are saved to `localStorage` and restored on reload
- 📱 **Responsive** - works on mobile, tablet, and desktop

## How the EMI is calculated

For a principal `P`, monthly interest rate `r` (annual rate ÷ 12 ÷ 100), and `n` monthly payments:

```
EMI = P × r × (1 + r)^n / ((1 + r)^n − 1)
```

When the interest rate is 0, the EMI is simply `P / n`.

## Tech stack

- [React 18](https://react.dev/) (Create React App)
- [MUI 5](https://mui.com/) for UI components and theming
- [Chart.js 4](https://www.chartjs.org/) + [react-chartjs-2](https://react-chartjs-2.js.org/) for the breakdown chart

## Getting started

Requires [Node.js](https://nodejs.org/) 18 or newer.

```bash
# Install dependencies
npm install

# Run the development server (http://localhost:3000)
npm run dev

# Or build for production and serve the static bundle
npm run build
npm start
```

## Project structure

```
├── public/          # Static HTML template
├── src/
│   ├── App.js       # Calculator UI, theme, and EMI logic
│   └── index.js     # React entry point
└── docs/            # README assets
```

## Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for how to get started.

## Demo
[Demo Website](https://loan-calculator.andyfransisko.com)

## License

[MIT](LICENSE) © Andy Fransisko
