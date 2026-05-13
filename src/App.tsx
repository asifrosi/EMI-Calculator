/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { RefreshCcw, Smartphone, Share2 } from 'lucide-react';

// Replicating the custom logo from drawable/logo.xml
const Logo = () => (
  <svg width="56" height="56" viewBox="0 0 56 56" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M28 2L50 14V42L28 54L6 42V14L28 2Z" fill="#0D2B26" />
    <path d="M28 4L49 15.5V40.5L28 52L7 40.5V15.5L28 4Z" stroke="#00F0C2" strokeWidth="1.5" />
    <path d="M20 18H34M20 28H30M20 38H34M20 18V38" stroke="#00F0C2" strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="36" cy="18" r="2" fill="#00F0C2" />
    <circle cx="32" cy="28" r="2" fill="#FFB547" />
    <circle cx="36" cy="38" r="2" fill="#00F0C2" />
    <path d="M37 22L33 34" stroke="#FFB547" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

interface EMIResults {
  monthlyEmi: number;
  totalInterest: number;
  totalPayment: number;
}

export default function App() {
  const [loanAmount, setLoanAmount] = useState<string>('500000');
  const [interestRate, setInterestRate] = useState<string>('12.5');
  const [tenure, setTenure] = useState<string>('60');
  const [results, setResults] = useState<EMIResults | null>(null);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(val);
  };

  const calculateEMI = useCallback(() => {
    const p = parseFloat(loanAmount.replace(/,/g, ''));
    const annualRate = parseFloat(interestRate);
    const n = parseFloat(tenure);

    if (isNaN(p) || isNaN(annualRate) || isNaN(n) || p <= 0 || annualRate <= 0 || n <= 0) {
      alert("Please fill all fields with valid positive values");
      return;
    }

    const r = annualRate / 12 / 100;
    let emi: number;

    if (r === 0) {
      emi = p / n;
    } else {
      const power = Math.pow(1 + r, n);
      emi = (p * r * power) / (power - 1);
    }

    const totalPayment = emi * n;
    const totalInterest = totalPayment - p;

    setResults({
      monthlyEmi: emi,
      totalInterest: totalInterest,
      totalPayment: totalPayment,
    });
  }, [loanAmount, interestRate, tenure]);

  // Initial calculation
  React.useEffect(() => {
    calculateEMI();
  }, []);

  const resetAll = () => {
    setLoanAmount('');
    setInterestRate('');
    setTenure('');
    setResults(null);
  };

  const shareDetails = async () => {
    if (!results) return;

    const shareData = {
      title: 'EMI Calculation Details',
      text: `Loan Amount: ৳${loanAmount}\nInterest Rate: ${interestRate}%\nTenure: ${tenure} Months\n\nMonthly EMI: ৳${formatCurrency(results.monthlyEmi)}\nTotal Interest: ৳${formatCurrency(results.totalInterest)}\nTotal Payment: ৳${formatCurrency(results.totalPayment)}\n\nCalculated via EMI Calc Pro`,
      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);
      } else {
        await navigator.clipboard.writeText(shareData.text);
        alert('Details copied to clipboard!');
      }
    } catch (err) {
      console.error('Error sharing:', err);
    }
  };

  const principalRatio = results ? (parseFloat(loanAmount.replace(/,/g, '')) / results.totalPayment) * 100 : 0;
  const interestRatio = 100 - principalRatio;

  return (
    <div className="min-h-screen bg-bg-dark text-text-primary p-6 lg:p-10 flex flex-col font-sans">
      {/* Header */}
      <header className="flex items-center justify-between mb-10 max-w-7xl mx-auto w-full">
        <div className="flex items-center gap-4">
          <Logo />
          <div>
            <h1 className="text-2xl font-extrabold tracking-widest text-text-primary leading-tight uppercase">
              EMI
            </h1>
            <span className="text-[10px] tracking-[0.4em] text-accent font-bold">
              CALCULATOR
            </span>
          </div>
        </div>
        <div className="text-[12px] text-text-muted font-mono bg-bg-card px-3 py-1 rounded-full border border-border">
          v1.0.4 PRO
        </div>
      </header>

      {/* Main Layout */}
      <main className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-[420px_1fr] gap-10 flex-1 min-h-0">
        
        {/* Left Side: Inputs */}
        <section className="flex flex-col gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-[11px] tracking-[0.15em] text-text-secondary uppercase font-bold">
              Loan Amount
            </label>
            <div className="relative group">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-text-muted font-bold text-lg select-none">৳</span>
              <input
                type="text"
                value={loanAmount}
                onChange={(e) => setLoanAmount(e.target.value)}
                placeholder="0"
                className="w-full h-14 bg-bg-input border border-border rounded-xl pl-9 pr-4 text-text-primary text-xl font-bold transition-all focus:border-accent group-hover:border-text-muted outline-none"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[11px] tracking-[0.15em] text-text-secondary uppercase font-bold">
              Annual Interest Rate
            </label>
            <div className="relative group">
              <input
                type="number"
                step="0.1"
                value={interestRate}
                onChange={(e) => setInterestRate(e.target.value)}
                placeholder="0"
                className="w-full h-14 bg-bg-input border border-border rounded-xl px-4 text-text-primary text-xl font-bold transition-all focus:border-accent group-hover:border-text-muted outline-none"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted font-bold text-sm select-none">%</span>
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <label className="text-[11px] tracking-[0.15em] text-text-secondary uppercase font-bold">
              Loan Tenure
            </label>
            <div className="relative group">
              <input
                type="number"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                placeholder="0"
                className="w-full h-14 bg-bg-input border border-border rounded-xl px-4 text-text-primary text-xl font-bold transition-all focus:border-accent group-hover:border-text-muted outline-none"
              />
              <span className="absolute right-4 top-1/2 -translate-y-1/2 text-text-muted font-bold text-xs select-none">Months</span>
            </div>
          </div>

          <button
            onClick={calculateEMI}
            className="w-full h-14 bg-accent hover:bg-accent-dim text-bg-dark text-sm font-extrabold tracking-[0.15em] rounded-2xl transition-all shadow-xl shadow-accent/20 uppercase mt-2 active:scale-[0.98]"
          >
            Calculate EMI
          </button>

          <p className="mt-auto text-text-muted text-[12px] leading-relaxed max-w-sm">
            Your monthly payment is calculated using the standard reducing balance method. Terms and conditions apply based on your banking provider.
          </p>
        </section>

        {/* Right Side: Results Pane */}
        <section className="bg-bg-card border border-border rounded-[24px] p-8 lg:p-10 flex flex-col shadow-2xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-accent/10 transition-colors duration-700" />
          
          <AnimatePresence mode="wait">
            {results ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="flex flex-col h-full"
              >
                <div className="mb-8">
                  <span className="text-[12px] tracking-[0.15em] text-text-secondary font-bold uppercase">MONTHLY EMI</span>
                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-4xl font-bold text-accent">৳</span>
                    <span className="text-7xl font-black text-accent tracking-tighter">
                      {formatCurrency(results.monthlyEmi)}
                    </span>
                  </div>
                </div>

                <div className="h-[1px] bg-border mb-8" />

                <div className="grid grid-cols-2 gap-8 mb-10">
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] tracking-[0.12em] text-text-muted uppercase font-bold">TOTAL INTEREST</span>
                    <span className="text-3xl font-extrabold text-red-accent tracking-tight">
                      ৳ {formatCurrency(results.totalInterest)}
                    </span>
                  </div>
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] tracking-[0.12em] text-text-muted uppercase font-bold">TOTAL PAYMENT</span>
                    <span className="text-3xl font-extrabold text-gold-accent tracking-tight">
                      ৳ {formatCurrency(results.totalPayment)}
                    </span>
                  </div>
                </div>

                {/* Graph Visualization */}
                <div className="flex flex-col mt-auto">
                  <div className="flex items-end gap-3 h-48 mb-6">
                    <div className="flex-1 flex flex-col gap-2">
                      <div 
                        className="w-full bg-accent-dim rounded-lg graph-bar relative overflow-hidden group/bar"
                        style={{ height: `${principalRatio}%` }}
                      >
                         <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/bar:opacity-100 transition-opacity" />
                         <span className="absolute top-2 w-full text-center text-bg-dark text-[10px] font-bold opacity-0 group-hover/bar:opacity-100 transition-opacity">Principal</span>
                      </div>
                      <span className="text-[10px] text-text-muted text-center font-bold">Principal</span>
                    </div>
                    <div className="flex-1 flex flex-col gap-2">
                      <div 
                        className="w-full bg-red-accent rounded-lg graph-bar relative overflow-hidden group/bar"
                        style={{ height: `${interestRatio}%` }}
                      >
                        <div className="absolute inset-0 bg-white/10 opacity-0 group-hover/bar:opacity-100 transition-opacity" />
                        <span className="absolute top-2 w-full text-center text-white text-[10px] font-bold opacity-0 group-hover/bar:opacity-100 transition-opacity">Interest</span>
                      </div>
                      <span className="text-[10px] text-text-muted text-center font-bold">Interest</span>
                    </div>
                    
                    {/* Legends */}
                    <div className="flex-[1.5] ml-4 flex flex-col justify-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-1 rounded bg-accent-dim" />
                        <div className="flex flex-col">
                          <span className="text-[11px] text-text-secondary font-bold">Principal ({principalRatio.toFixed(1)}%)</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-1 rounded bg-red-accent" />
                        <div className="flex flex-col">
                          <span className="text-[11px] text-text-secondary font-bold">Interest ({interestRatio.toFixed(1)}%)</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-center gap-4 mx-auto">
                    <button
                      onClick={shareDetails}
                      className="flex items-center justify-center gap-2 py-3 px-6 text-[11px] tracking-[0.2em] text-accent hover:text-accent-dim transition-all uppercase font-black group bg-accent/10 rounded-full border border-accent/20"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      SHARE
                    </button>
                    <button
                      onClick={resetAll}
                      className="flex items-center justify-center gap-2 py-3 px-6 text-[11px] tracking-[0.2em] text-text-secondary hover:text-text-primary transition-all uppercase font-black group bg-bg-dark/40 rounded-full border border-border"
                    >
                      <RefreshCcw className="w-3.5 h-3.5 group-hover:rotate-180 transition-transform duration-500" />
                      RESET ALL VALUES
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="h-full flex items-center justify-center text-text-muted italic">
                Enter values to see detailed projection
              </div>
            )}
          </AnimatePresence>
        </section>
      </main>
    </div>
  );
}
