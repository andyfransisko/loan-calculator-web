import React, { useState, useEffect } from 'react';
import {
  ThemeProvider,
  createTheme,
  CssBaseline,
  Box,
  Grid,
  Paper,
  Typography,
  TextField,
  Slider,
  Divider,
  InputAdornment,
} from '@mui/material';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from 'chart.js';
import { Doughnut } from 'react-chartjs-2';

ChartJS.register(ArcElement, Tooltip, Legend);

const STORAGE_KEY = 'emi_calc_v2';

const DEFAULT_INPUTS = {
  loanAmount: 250000,
  annualRate: 6.5,
  tenureYears: 20,
};

// Validated 2-slot categorical palette (light surface): blue = principal, aqua = interest
const COLORS = {
  principal: '#2a78d6',
  principalDark: '#1c5cab',
  principalDeep: '#0d366b',
  interest: '#1baf7a',
  interestDark: '#0e7a55',
  surface: '#fcfcfb',
};

const theme = createTheme({
  palette: {
    primary: { main: COLORS.principal, dark: COLORS.principalDark },
    secondary: { main: COLORS.interest, dark: COLORS.interestDark },
    background: { default: '#f4f6fa', paper: '#ffffff' },
    text: { primary: '#0f172a', secondary: '#5b6472' },
  },
  typography: {
    fontFamily: '"Inter", system-ui, -apple-system, "Segoe UI", "Roboto", sans-serif',
  },
  shape: { borderRadius: 14 },
  components: {
    MuiPaper: {
      styleOverrides: {
        root: {
          border: '1px solid rgba(15, 23, 42, 0.08)',
          boxShadow: '0 10px 30px rgba(13, 54, 107, 0.07)',
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            backgroundColor: '#fbfcfe',
          },
        },
      },
    },
  },
});

const formatCurrency = (value) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

const formatNumber = (value) => new Intl.NumberFormat('en-US').format(value);

const computeEMI = (P, annualRate, tenureYears) => {
  const n = Math.round(tenureYears) * 12;
  if (n <= 0 || P <= 0) return 0;
  if (annualRate === 0) return P / n;
  const r = annualRate / 100 / 12;
  const factor = Math.pow(1 + r, n);
  return (P * r * factor) / (factor - 1);
};

const loadInputs = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      const loanAmount = Number(parsed.loanAmount);
      const annualRate = Number(parsed.annualRate);
      const tenureYears = Number(parsed.tenureYears);
      if (loanAmount > 0 && annualRate >= 0 && tenureYears >= 1) {
        return { loanAmount, annualRate, tenureYears };
      }
    }
  } catch {}
  return { ...DEFAULT_INPUTS };
};

const LOAN_MIN = 10000;
const LOAN_MAX = 2000000;
const RATE_MIN = 0.5;
const RATE_MAX = 20;
const TENURE_MIN = 1;
const TENURE_MAX = 30;

function SliderRow({ min, max, step, value, onChange }) {
  return (
    <Slider
      min={min}
      max={max}
      step={step}
      value={Math.min(max, Math.max(min, value))}
      onChange={(_, v) => onChange(v)}
      sx={{
        mt: 1.5,
        color: 'primary.main',
        height: 6,
        '& .MuiSlider-thumb': {
          width: 18,
          height: 18,
          bgcolor: '#fff',
          border: '2.5px solid currentColor',
          boxShadow: '0 2px 6px rgba(13, 54, 107, 0.25)',
          '&:hover, &.Mui-focusVisible': {
            boxShadow: '0 0 0 8px rgba(42, 120, 214, 0.12)',
          },
        },
        '& .MuiSlider-rail': { opacity: 0.25 },
      }}
    />
  );
}

function RangeLabels({ left, right }) {
  return (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: -1 }}>
      <Typography variant="caption" color="text.secondary">{left}</Typography>
      <Typography variant="caption" color="text.secondary">{right}</Typography>
    </Box>
  );
}

function SummaryCard({ label, value, accent, bgcolor, color }) {
  return (
    <Box
      sx={{
        textAlign: 'center',
        p: 2,
        bgcolor,
        borderRadius: 3,
        height: '100%',
        boxSizing: 'border-box',
        borderTop: `3px solid ${accent}`,
      }}
    >
      <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 0.5, fontWeight: 500 }}>
        {label}
      </Typography>
      <Typography variant="subtitle1" fontWeight={700} sx={{ color: color || 'text.primary' }}>
        {value}
      </Typography>
    </Box>
  );
}

export default function App() {
  const [loanAmount, setLoanAmount] = useState(() => loadInputs().loanAmount);
  const [annualRate, setAnnualRate] = useState(() => loadInputs().annualRate);
  const [tenureYears, setTenureYears] = useState(() => loadInputs().tenureYears);

  const [loanText, setLoanText] = useState(() => String(loadInputs().loanAmount));
  const [rateText, setRateText] = useState(() => String(loadInputs().annualRate));
  const [tenureText, setTenureText] = useState(() => String(loadInputs().tenureYears));

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ loanAmount, annualRate, tenureYears }));
  }, [loanAmount, annualRate, tenureYears]);

  const P = Math.max(0, Number(loanAmount) || 0);
  const rate = Math.max(0, Number(annualRate) || 0);
  const tenure = Math.max(1, Math.round(Number(tenureYears) || 1));
  const n = tenure * 12;

  const emi = computeEMI(P, rate, tenure);
  const totalPayable = emi * n;
  const totalInterest = Math.max(0, totalPayable - P);

  const chartData = {
    labels: ['Principal', 'Total Interest'],
    datasets: [
      {
        data: [P, totalInterest],
        backgroundColor: [COLORS.principal, COLORS.interest],
        borderColor: [COLORS.surface, COLORS.surface],
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: true,
    cutout: '68%',
    plugins: {
      legend: {
        position: 'bottom',
        labels: {
          padding: 20,
          color: '#0f172a',
          font: { size: 13, family: 'Inter, system-ui, sans-serif' },
          usePointStyle: true,
          pointStyleWidth: 12,
        },
      },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        cornerRadius: 8,
        callbacks: {
          label: (ctx) => `  ${ctx.label}: ${formatCurrency(ctx.raw)}`,
        },
      },
    },
  };

  const handleLoanAmountChange = (val) => {
    setLoanText(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) setLoanAmount(num);
  };

  const handleRateChange = (val) => {
    setRateText(val);
    const num = parseFloat(val);
    if (!isNaN(num) && num >= 0) setAnnualRate(num);
  };

  const handleTenureChange = (val) => {
    setTenureText(val);
    const num = parseInt(val, 10);
    if (!isNaN(num) && num >= 1) setTenureYears(num);
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        {/* Header */}
        <Box
          sx={{
            background: `radial-gradient(120% 160% at 85% -20%, rgba(27, 175, 122, 0.35) 0%, transparent 45%),
                         linear-gradient(135deg, ${COLORS.principalDark} 0%, ${COLORS.principalDeep} 100%)`,
            color: '#fff',
            py: { xs: 4, md: 5.5 },
            px: 2,
            textAlign: 'center',
            mb: { xs: -3, md: -4 },
            pb: { xs: 7, md: 9 },
          }}
        >
          <Typography
            variant="h4"
            fontWeight={800}
            letterSpacing={-0.5}
            sx={{ fontSize: { xs: '1.7rem', md: '2.2rem' } }}
          >
            Loan EMI Calculator
          </Typography>
          <Typography variant="body1" sx={{ opacity: 0.8, mt: 1, maxWidth: 480, mx: 'auto' }}>
            Instantly calculate your monthly repayment, total interest &amp; more
          </Typography>
        </Box>

        {/* Main Content */}
        <Box sx={{ maxWidth: 1100, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, pb: 6, position: 'relative' }}>
          <Grid container spacing={3} alignItems="stretch">

            {/* ── Input Panel ── */}
            <Grid item xs={12} md={5}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3.5 },
                  borderRadius: 4,
                  height: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Loan Details
                </Typography>
                <Divider sx={{ mb: 3 }} />

                {/* Loan Amount */}
                <Box sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" fontWeight={600}>Loan Amount</Typography>
                    <Typography variant="body2" color="primary.dark" fontWeight={700}>
                      ${formatNumber(P)}
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Principal Amount"
                    value={loanText}
                    onChange={(e) => handleLoanAmountChange(e.target.value)}
                    onBlur={() => setLoanText(String(loanAmount))}
                    InputProps={{
                      startAdornment: <InputAdornment position="start">$</InputAdornment>,
                    }}
                    inputProps={{ min: 0, step: 5000 }}
                  />
                  <SliderRow
                    min={LOAN_MIN}
                    max={LOAN_MAX}
                    step={5000}
                    value={loanAmount}
                    onChange={(v) => { setLoanAmount(v); setLoanText(String(v)); }}
                  />
                  <RangeLabels left="$10K" right="$2M" />
                </Box>

                {/* Annual Interest Rate */}
                <Box sx={{ mb: 4 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" fontWeight={600}>Annual Interest Rate</Typography>
                    <Typography variant="body2" color="primary.dark" fontWeight={700}>
                      {rate}%
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Interest Rate"
                    value={rateText}
                    onChange={(e) => handleRateChange(e.target.value)}
                    onBlur={() => setRateText(String(annualRate))}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">% p.a.</InputAdornment>,
                    }}
                    inputProps={{ min: 0, max: 50, step: 0.1 }}
                  />
                  <SliderRow
                    min={RATE_MIN}
                    max={RATE_MAX}
                    step={0.1}
                    value={annualRate}
                    onChange={(v) => { setAnnualRate(v); setRateText(String(v)); }}
                  />
                  <RangeLabels left="0.5%" right="20%" />
                </Box>

                {/* Tenure */}
                <Box sx={{ mb: 1 }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                    <Typography variant="body2" fontWeight={600}>Loan Tenure</Typography>
                    <Typography variant="body2" color="primary.dark" fontWeight={700}>
                      {tenure} {tenure === 1 ? 'Year' : 'Years'}
                    </Typography>
                  </Box>
                  <TextField
                    fullWidth
                    size="small"
                    type="number"
                    label="Tenure"
                    value={tenureText}
                    onChange={(e) => handleTenureChange(e.target.value)}
                    onBlur={() => setTenureText(String(tenureYears))}
                    InputProps={{
                      endAdornment: <InputAdornment position="end">Years</InputAdornment>,
                    }}
                    inputProps={{ min: 1, max: 30, step: 1 }}
                  />
                  <SliderRow
                    min={TENURE_MIN}
                    max={TENURE_MAX}
                    step={1}
                    value={tenureYears}
                    onChange={(v) => { setTenureYears(v); setTenureText(String(v)); }}
                  />
                  <RangeLabels left="1 Year" right="30 Years" />
                </Box>
              </Paper>
            </Grid>

            {/* ── Results Panel ── */}
            <Grid item xs={12} md={7}>
              <Paper
                elevation={0}
                sx={{
                  p: { xs: 2.5, md: 3.5 },
                  borderRadius: 4,
                  height: '100%',
                  boxSizing: 'border-box',
                }}
              >
                <Typography variant="h6" fontWeight={700} gutterBottom>
                  Loan Summary
                </Typography>
                <Divider sx={{ mb: 3 }} />

                {/* Monthly EMI — focal point */}
                <Box
                  sx={{
                    background: `linear-gradient(135deg, ${COLORS.principal} 0%, ${COLORS.principalDark} 100%)`,
                    borderRadius: 3,
                    p: { xs: 2.5, md: 3 },
                    textAlign: 'center',
                    mb: 3,
                    color: '#fff',
                    boxShadow: '0 12px 28px rgba(28, 92, 171, 0.35)',
                  }}
                >
                  <Typography
                    variant="overline"
                    sx={{ opacity: 0.85, letterSpacing: 2, fontSize: '0.7rem' }}
                  >
                    Monthly EMI
                  </Typography>
                  <Typography
                    variant="h3"
                    fontWeight={800}
                    sx={{ fontSize: { xs: '2rem', sm: '2.5rem', md: '3rem' }, lineHeight: 1.2, letterSpacing: -1 }}
                  >
                    {formatCurrency(emi)}
                  </Typography>
                  <Typography variant="caption" sx={{ opacity: 0.85 }}>
                    per month for {tenure} {tenure === 1 ? 'year' : 'years'}
                  </Typography>
                </Box>

                {/* Breakdown cards */}
                <Grid container spacing={2} sx={{ mb: 3 }}>
                  <Grid item xs={12} sm={4}>
                    <SummaryCard
                      label="Principal Amount"
                      value={formatCurrency(P)}
                      bgcolor="#eef4fc"
                      accent={COLORS.principal}
                      color={COLORS.principalDark}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <SummaryCard
                      label="Total Interest"
                      value={formatCurrency(totalInterest)}
                      bgcolor="#e9f7f1"
                      accent={COLORS.interest}
                      color={COLORS.interestDark}
                    />
                  </Grid>
                  <Grid item xs={12} sm={4}>
                    <SummaryCard
                      label="Total Payable"
                      value={formatCurrency(totalPayable)}
                      bgcolor="#f4f4f2"
                      accent="#5b6472"
                    />
                  </Grid>
                </Grid>

                {/* Principal vs Interest Chart */}
                <Box sx={{ maxWidth: 300, mx: 'auto', position: 'relative' }}>
                  <Typography
                    variant="body2"
                    fontWeight={600}
                    color="text.secondary"
                    sx={{ textAlign: 'center', mb: 1 }}
                  >
                    Principal vs. Interest Breakdown
                  </Typography>
                  <Doughnut data={chartData} options={chartOptions} />
                </Box>
              </Paper>
            </Grid>

          </Grid>
        </Box>
      </Box>
    </ThemeProvider>
  );
}
