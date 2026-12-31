import { useState } from 'react';
import { ArrowLeftRight, MessageCircle } from 'lucide-react';
import {
  AGENCY_CONTACT,
  FOREX_CURRENCIES,
  type ForexCurrency,
} from '../data/travelData';
import {
  buildWhatsAppUrl,
  formatForeignCurrency,
  formatInr,
} from '../utils/whatsapp';

const QUICK_INR_AMOUNTS = [10000, 25000, 50000, 100000];

export function ForexCalculator() {
  const [selectedCode, setSelectedCode] = useState<ForexCurrency['code']>('THB');
  const [direction, setDirection] = useState<'INR_TO_FX' | 'FX_TO_INR'>(
    'INR_TO_FX'
  );
  const [inputValue, setInputValue] = useState<string>('25000');

  const currency =
    FOREX_CURRENCIES.find((item) => item.code === selectedCode) ??
    FOREX_CURRENCIES[0];

  const numericAmount = Math.max(0, Number.parseFloat(inputValue) || 0);

  const inrAmount =
    direction === 'INR_TO_FX'
      ? numericAmount
      : currency.ratePerInr > 0
      ? numericAmount / currency.ratePerInr
      : 0;

  const fxAmount =
    direction === 'INR_TO_FX'
      ? numericAmount * currency.ratePerInr
      : numericAmount;

  const handleSwap = () => {
    if (direction === 'INR_TO_FX') {
      setDirection('FX_TO_INR');
      setInputValue(fxAmount > 0 ? String(Math.round(fxAmount)) : '1000');
    } else {
      setDirection('INR_TO_FX');
      setInputValue(inrAmount > 0 ? String(Math.round(inrAmount)) : '25000');
    }
  };

  const handleCurrencySelect = (code: ForexCurrency['code']) => {
    setSelectedCode(code);
  };

  const whatsappMessage = [
    `Hello ${AGENCY_CONTACT.name},`,
    `I would like to check today's live forex exchange rate.`,
    `Currency: ${currency.name} (${currency.code})`,
    `Approximate INR Amount: ${formatInr(Math.round(inrAmount))}`,
    `Estimated Foreign Currency: ${currency.symbol}${formatForeignCurrency(fxAmount, currency.code)} ${currency.code}`,
    `Please confirm your live rate and collection/delivery process.`,
  ].join('\n');

  return (
    <section id="forex" className="py-20 sm:py-24 bg-[#F8FAFB] border-b border-slate-200">
      <div className="max-w-[1200px] mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Editorial copy */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-[#0E6B62]">
              Foreign Currency Exchange
            </p>
            <h2 className="mt-2.5 font-display text-3xl sm:text-4xl font-medium text-[#0D2428] leading-[1.15] tracking-tight">
              Land prepared with competitive travel forex.
            </h2>
            <p className="mt-4 text-sm sm:text-base text-slate-600 leading-relaxed">
              Skip high airport counter markups. Estimate your cash requirement
              for Thailand, Bali, or Vietnam here and lock your live exchange
              rate directly with our desk before departure.
            </p>

            <dl className="mt-8 divide-y divide-slate-200 border-t border-b border-slate-200">
              {FOREX_CURRENCIES.map((item) => (
                <div
                  key={item.code}
                  className="py-3.5 flex items-center justify-between gap-4"
                >
                  <div>
                    <dt className="text-sm font-medium text-[#0D2428]">
                      {item.name} ({item.code})
                    </dt>
                    <dd className="text-xs text-slate-500">{item.country}</dd>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCurrencySelect(item.code)}
                    className={`text-sm font-semibold tabular-nums transition-colors cursor-pointer ${
                      selectedCode === item.code
                        ? 'text-[#0E6B62]'
                        : 'text-slate-600 hover:text-[#0D2428]'
                    }`}
                  >
                    ₹1 ≈ {item.symbol}
                    {item.ratePerInr}
                  </button>
                </div>
              ))}
            </dl>
          </div>

          {/* Interactive Forex Calculator Panel */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-lg p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="text-base font-semibold text-[#0D2428]">
                Indicative Forex Estimator
              </h3>
              <button
                type="button"
                onClick={handleSwap}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0E6B62] hover:text-[#0A534C] transition-colors cursor-pointer"
              >
                <ArrowLeftRight className="w-3.5 h-3.5" />
                Swap direction
              </button>
            </div>

            {/* Currency selector tabs */}
            <div
              role="group"
              aria-label="Choose currency"
              className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2"
            >
              {FOREX_CURRENCIES.map((item) => {
                const active = item.code === selectedCode;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => handleCurrencySelect(item.code)}
                    className={`py-2.5 px-3 rounded-md border text-sm font-medium transition-colors whitespace-nowrap cursor-pointer ${
                      active
                        ? 'border-[#0E6B62] bg-[#0E6B62] text-white'
                        : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                    }`}
                  >
                    {item.code} ({item.symbol})
                  </button>
                );
              })}
            </div>

            {/* Input field */}
            <div className="mt-6">
              <label
                htmlFor="forex-amount-input"
                className="block text-xs font-medium text-slate-500 mb-2"
              >
                {direction === 'INR_TO_FX'
                  ? 'Amount in Indian Rupees (INR)'
                  : `Amount in ${currency.name} (${currency.code})`}
              </label>
              <div className="flex items-center border border-slate-300 focus-within:border-[#0E6B62] rounded-md bg-white overflow-hidden">
                <span className="px-4 py-3 text-sm font-semibold text-slate-500 bg-slate-50 border-r border-slate-200 tabular-nums">
                  {direction === 'INR_TO_FX' ? 'INR ₹' : `${currency.code} ${currency.symbol}`}
                </span>
                <input
                  id="forex-amount-input"
                  type="number"
                  min={0}
                  step="any"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="w-full px-4 py-3 text-lg font-semibold text-[#0D2428] tabular-nums focus:outline-none"
                  placeholder="Enter amount"
                />
              </div>

              {direction === 'INR_TO_FX' && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {QUICK_INR_AMOUNTS.map((amt) => (
                    <button
                      key={amt}
                      type="button"
                      onClick={() => setInputValue(String(amt))}
                      className="px-3 py-1.5 text-xs font-medium text-slate-600 border border-slate-200 hover:border-[#0E6B62] hover:text-[#0E6B62] rounded-md transition-colors tabular-nums cursor-pointer"
                    >
                      {formatInr(amt)}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Result display */}
            <div className="mt-7 pt-6 border-t border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-slate-500">
                  {direction === 'INR_TO_FX'
                    ? `Estimated ${currency.name}`
                    : 'Estimated Indian Rupees'}
                </p>
                <p className="mt-1 font-display text-3xl sm:text-4xl font-medium text-[#0D2428] tabular-nums">
                  {direction === 'INR_TO_FX'
                    ? `${currency.symbol}${formatForeignCurrency(fxAmount, currency.code)}`
                    : formatInr(Math.round(inrAmount))}
                </p>
                <p className="mt-1.5 text-xs text-slate-500">{currency.note}</p>
              </div>

              <a
                href={buildWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[#0E6B62] hover:bg-[#0A534C] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                <MessageCircle className="w-4 h-4" />
                Confirm Live Rate
              </a>
            </div>

            <p className="mt-5 text-xs text-slate-500 leading-relaxed">
              Rates shown above are indicative planning estimates only. Final
              currency exchange rates and KYC requirements are confirmed live
              over WhatsApp Business.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
