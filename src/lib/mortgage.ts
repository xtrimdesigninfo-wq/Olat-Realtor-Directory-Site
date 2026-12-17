export interface MortgageInput {
  propertyPrice: number;
  downPaymentPercent: number;
  annualInterestRate: number;
  loanTermYears: number;
}

export interface MortgageBreakdown {
  propertyPrice: number;
  downPaymentPercent: number;
  downPaymentAmount: number;
  loanPrincipal: number;
  annualInterestRate: number;
  loanTermYears: number;
  totalMonths: number;
  monthlyPayment: number;
  totalRepayment: number;
  totalInterest: number;
  principalSharePercent: number;
  interestSharePercent: number;
}

function clamp(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(Math.max(value, min), max);
}

export function calculateMortgageRepayment(input: MortgageInput): MortgageBreakdown {
  const propertyPrice = Math.max(0, Number.isFinite(input.propertyPrice) ? input.propertyPrice : 0);
  const downPaymentPercent = clamp(input.downPaymentPercent, 0, 95);
  const annualInterestRate = clamp(input.annualInterestRate, 0, 50);
  const loanTermYears = clamp(Math.round(input.loanTermYears), 1, 35);

  const downPaymentAmount = propertyPrice * (downPaymentPercent / 100);
  const loanPrincipal = Math.max(0, propertyPrice - downPaymentAmount);
  const totalMonths = loanTermYears * 12;

  let monthlyPayment = 0;
  if (loanPrincipal > 0 && totalMonths > 0) {
    if (annualInterestRate === 0) {
      monthlyPayment = loanPrincipal / totalMonths;
    } else {
      const monthlyRate = annualInterestRate / 100 / 12;
      const factor = Math.pow(1 + monthlyRate, totalMonths);
      monthlyPayment = (loanPrincipal * (monthlyRate * factor)) / (factor - 1);
    }
  }

  const totalRepayment = monthlyPayment * totalMonths;
  const totalInterest = Math.max(0, totalRepayment - loanPrincipal);

  const principalSharePercent =
    totalRepayment > 0 ? Math.round((loanPrincipal / totalRepayment) * 100) : 100;
  const interestSharePercent = Math.max(0, 100 - principalSharePercent);

  return {
    propertyPrice,
    downPaymentPercent,
    downPaymentAmount,
    loanPrincipal,
    annualInterestRate,
    loanTermYears,
    totalMonths,
    monthlyPayment,
    totalRepayment,
    totalInterest,
    principalSharePercent,
    interestSharePercent,
  };
}
