import React, { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { ArrowRightLeft, Trash2, Copy, Check } from 'lucide-react';

type Category = 'Length' | 'Weight' | 'Currency';

// Mock data for Length, Weight, and as a fallback for Currency
const CONVERSION_RATES = {
  Length: {
    Meters: 1,
    Kilometers: 1000,
    Miles: 1609.34,
    Inches: 0.0254,
    Feet: 0.3048,
  },
  Weight: {
    Kilograms: 1,
    Grams: 0.001,
    Pounds: 0.453592,
    Ounces: 0.0283495,
  },
  Currency: {
    USD: 1,
    EUR: 0.93,
    INR: 83.45,
    GBP: 0.79,
  },
};

const UnitConverterPage: React.FC = () => {
  const [category, setCategory] = useState<Category>('Length');
  const [fromUnit, setFromUnit] = useState<string>('Meters');
  const [toUnit, setToUnit] = useState<string>('Kilometers');
  const [inputValue, setInputValue] = useState('1');
  const [result, setResult] = useState<string>('');
  const [history, setHistory] = useLocalStorage<string[]>('app-converter-history', []);
  const [copied, setCopied] = useState(false);
  
  const [currencyRates, setCurrencyRates] = useState<Record<string, number> | null>(null);
  const [isLoadingRates, setIsLoadingRates] = useState(false);
  const [errorRates, setErrorRates] = useState<string | null>(null);

  // Fetch currency rates when category is switched to Currency
  useEffect(() => {
    const fetchCurrencyRates = async () => {
      if (category === 'Currency' && !currencyRates) {
        setIsLoadingRates(true);
        setErrorRates(null);
        try {
          const response = await fetch('https://open.er-api.com/v6/latest/USD');
          if (!response.ok) throw new Error('Network response was not ok.');
          const data = await response.json();
          if (data.result === 'success') {
            setCurrencyRates(data.rates);
          } else {
            throw new Error('API request was not successful.');
          }
        } catch (error) {
          console.error("Failed to fetch currency rates:", error);
          setErrorRates('Could not load live rates. Using fallback data.');
          setCurrencyRates(CONVERSION_RATES.Currency); // Fallback
        } finally {
          setIsLoadingRates(false);
        }
      }
    };
    fetchCurrencyRates();
  }, [category, currencyRates]);

  const units = category === 'Currency' && currencyRates
    ? Object.keys(currencyRates)
    : Object.keys(CONVERSION_RATES[category]);

  const convert = useCallback(() => {
    const value = parseFloat(inputValue);
    if (isNaN(value) || !inputValue) {
      setResult('');
      return;
    }

    let finalResult;

    if (category === 'Currency' && currencyRates) {
      const fromRate = currencyRates[fromUnit];
      const toRate = currencyRates[toUnit];
      if(fromRate && toRate) {
        const valueInBase = value / fromRate; // Convert to base (USD)
        finalResult = valueInBase * toRate;
      }
    } else {
      const rates = CONVERSION_RATES[category as 'Length' | 'Weight'];
      // @ts-ignore
      const fromRate = rates[fromUnit];
      // @ts-ignore
      const toRate = rates[toUnit];
      const baseValue = value * fromRate;
      finalResult = baseValue / toRate;
    }
    
    if (typeof finalResult === 'undefined') {
        setResult('');
        return;
    }

    const formattedResult = finalResult.toLocaleString(undefined, { 
        maximumFractionDigits: category === 'Currency' ? 2 : 5,
        minimumFractionDigits: category === 'Currency' ? 2 : 0,
    });
    setResult(formattedResult);
  }, [inputValue, fromUnit, toUnit, category, currencyRates]);

  useEffect(() => {
    convert();
  }, [convert]);

  useEffect(() => {
    const newUnits = category === 'Currency' && currencyRates
        ? Object.keys(currencyRates)
        : Object.keys(CONVERSION_RATES[category]);
    
    if (!newUnits.includes(fromUnit)) {
      setFromUnit(newUnits[0]);
    }
    if (!newUnits.includes(toUnit)) {
      setToUnit(newUnits[1] || newUnits[0]);
    }
  }, [category, currencyRates, fromUnit, toUnit]);

  const handleSaveConversion = () => {
    if (inputValue && result) {
      const resultString = `${inputValue} ${fromUnit} = ${result} ${toUnit}`;
      if (!history.includes(resultString)) {
        setHistory([resultString, ...history.slice(0, 19)]);
      }
    }
  };

  const handleSwap = () => {
    const oldInputValue = inputValue;
    const oldResult = result.replace(/,/g, '');
    setFromUnit(toUnit);
    setToUnit(fromUnit);
    setInputValue(oldResult);
    setResult(oldInputValue);
  };
  
  const handleCopy = () => {
    if (result) {
      navigator.clipboard.writeText(result);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all conversion history?')) {
      setHistory([]);
    }
  };

  return (
    <div className="max-w-md mx-auto flex flex-col gap-6">
      <div className="flex bg-b2 dark:bg-dark-b2 p-1 rounded-lg">
        {(Object.keys(CONVERSION_RATES) as Category[]).map(cat => (
          <button
            key={cat}
            onClick={() => setCategory(cat)}
            className={`w-full py-2 rounded-md text-sm font-semibold transition-colors ${
              category === cat ? 'bg-primary text-white' : 'hover:bg-b3 dark:hover:bg-dark-b3'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>
      
      {category === 'Currency' && (
        <div className="text-center text-xs text-gray-500 dark:text-gray-400 -mt-4">
          {isLoadingRates && 'Fetching live rates...'}
          {errorRates && errorRates}
          {currencyRates && !isLoadingRates && !errorRates && 'Live rates updated'}
        </div>
      )}

      <div className="bg-b2 dark:bg-dark-b2 p-6 rounded-xl shadow-lg">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="w-full flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">From</label>
            <input
              type="number"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Enter value"
              className="w-full p-3 bg-b1 dark:bg-dark-b1 border border-b3 dark:border-dark-b3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            <select
              value={fromUnit}
              onChange={(e) => setFromUnit(e.target.value)}
              className="w-full p-3 bg-b1 dark:bg-dark-b1 border border-b3 dark:border-dark-b3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {units.map(unit => <option key={unit} value={unit}>{unit}</option>)}
            </select>
          </div>
          
          <button onClick={handleSwap} className="p-3 my-4 rounded-full bg-b3 dark:bg-dark-b3 hover:bg-primary hover:text-white transition-all transform active:scale-90">
            <ArrowRightLeft size={20} />
          </button>

          <div className="w-full flex flex-col gap-2">
            <label className="text-sm font-medium text-gray-500 dark:text-gray-400">To</label>
            <div className="relative w-full h-12 flex items-center justify-end p-3 bg-b1 dark:bg-dark-b1 border border-b3 dark:border-dark-b3 rounded-lg">
              <span className="font-bold text-xl truncate">{result}</span>
              <button onClick={handleCopy} className="absolute right-2 p-1 text-gray-400 hover:text-primary">
                {copied ? <Check size={16} className="text-green-500" /> : <Copy size={16} />}
              </button>
            </div>
            <select
              value={toUnit}
              onChange={(e) => setToUnit(e.target.value)}
              className="w-full p-3 bg-b1 dark:bg-dark-b1 border border-b3 dark:border-dark-b3 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {units.map(unit => <option key={unit} value={unit}>{unit}</option>)}
            </select>
          </div>
        </div>
        <button
          onClick={handleSaveConversion}
          className="w-full mt-6 py-3 bg-primary text-white font-bold rounded-lg hover:bg-primary-focus transition-transform active:scale-95 shadow-md"
        >
          Save Conversion
        </button>
      </div>

      {history.length > 0 && (
        <div className="bg-b2 dark:bg-dark-b2 p-4 rounded-xl shadow-lg">
          <div className="flex justify-between items-center mb-2">
            <h3 className="font-bold text-lg">History</h3>
            <button onClick={handleClearHistory} className="p-2 text-red-500 hover:bg-red-100 dark:hover:bg-red-900/50 rounded-full">
              <Trash2 size={18} />
            </button>
          </div>
          <div className="max-h-48 overflow-y-auto space-y-2 pr-2 -mr-2">
            {history.map((item, index) => (
              <div key={index} className="bg-b1 dark:bg-dark-b1 p-2 rounded-md text-sm text-gray-600 dark:text-gray-300">
                {item}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UnitConverterPage;
