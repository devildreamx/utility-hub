
import React, { useState } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { Clipboard, History, CornerDownLeft } from 'lucide-react';
import { evaluate } from 'mathjs';

const CalculatorPage: React.FC = () => {
  const [expression, setExpression] = useState('');
  const [display, setDisplay] = useState('0');
  const [history, setHistory] = useLocalStorage<string[]>('app-calc-history', []);
  const [showHistory, setShowHistory] = useState(false);

  const handleInput = (value: string) => {
    if (display === 'Error') {
      setDisplay(value);
      setExpression(value);
      return;
    }
    if (display === '0' && value !== '.') {
      setDisplay(value);
      setExpression(value);
    } else {
      setDisplay(display + value);
      setExpression(expression + value);
    }
  };
  
  const handleOperator = (op: string) => {
    if (display === 'Error') return;
    const lastChar = expression.slice(-1);
    if (['+', '-', '*', '/'].includes(lastChar)) {
        setExpression(expression.slice(0, -1) + op);
    } else {
        setExpression(expression + op);
    }
    setDisplay(op);
  };
  
  const handleFunction = (func: string) => {
    if (display === 'Error') return;
    try {
        const result = evaluate(`${func}(${expression})`);
        const resultStr = String(result);
        setExpression(resultStr);
        setDisplay(resultStr);
    } catch {
        setDisplay('Error');
        setExpression('');
    }
  };

  const handleClear = () => {
    setExpression('');
    setDisplay('0');
  };

  const handleBackspace = () => {
    if (display === 'Error' || display.length === 1) {
      handleClear();
    } else {
      setDisplay(display.slice(0, -1));
      setExpression(expression.slice(0, -1));
    }
  };

  const handleEquals = () => {
    if (display === 'Error' || expression === '') return;
    try {
      const result = evaluate(expression);
      const resultStr = String(result);
      const newHistoryEntry = `${expression} = ${resultStr}`;
      setHistory([newHistoryEntry, ...history.slice(0, 49)]);
      setDisplay(resultStr);
      setExpression(resultStr);
    } catch {
      setDisplay('Error');
      setExpression('');
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(display);
  };

  const buttons = [
    'sin', 'cos', 'tan', 'C',
    'sqrt', '%', '(', ')',
    '7', '8', '9', '/',
    '4', '5', '6', '*',
    '1', '2', '3', '-',
    '0', '.', '=', '+',
  ];
  
  const renderButton = (btn: string) => {
    const isOperator = ['/', '*', '-', '+'].includes(btn);
    const isEquals = btn === '=';
    const isClear = btn === 'C';
    const isFunction = ['sin', 'cos', 'tan', 'sqrt', '%', '(', ')'].includes(btn);

    let action = () => handleInput(btn);
    if (isOperator) action = () => handleOperator(btn);
    else if (isEquals) action = handleEquals;
    else if (isClear) action = handleClear;
    else if (isFunction) action = () => handleFunction(btn);

    return (
        <button
            key={btn}
            onClick={action}
            className={`p-4 text-xl rounded-lg shadow-sm transition-colors
                ${isEquals ? 'bg-primary text-white col-span-2 hover:bg-primary-focus' : ''}
                ${isOperator || isFunction ? 'bg-b3 dark:bg-dark-b3 text-primary' : 'bg-b2 dark:bg-dark-b2'}
                hover:bg-b3 dark:hover:bg-dark-b3`}
        >
            {btn}
        </button>
    );
  };

  return (
    <div className="flex flex-col md:flex-row gap-4 h-[calc(100vh-100px)]">
      <div className="flex-grow flex flex-col bg-b1 dark:bg-dark-b1 rounded-lg p-4 shadow-inner">
        <div className="flex-grow relative bg-b2 dark:bg-dark-b2 rounded-lg p-4 text-right mb-4">
            <div className="text-gray-500 text-sm break-all">{expression || ' '}</div>
            <div className="text-4xl font-bold break-all">{display}</div>
            <button onClick={copyToClipboard} className="absolute top-2 left-2 p-2 text-gray-500 hover:text-primary"><Clipboard size={20} /></button>
            <button onClick={() => setShowHistory(!showHistory)} className="absolute top-2 right-2 p-2 text-gray-500 hover:text-primary"><History size={20} /></button>
        </div>
        <div className="grid grid-cols-4 gap-2">
            {buttons.map(btn => renderButton(btn))}
             <button onClick={handleBackspace} className="bg-b3 dark:bg-dark-b3 p-4 text-xl rounded-lg shadow-sm transition-colors hover:bg-b3 dark:hover:bg-dark-b3 text-primary"><CornerDownLeft/></button>
        </div>
      </div>
      {showHistory && (
        <div className="md:w-1/3 w-full bg-b2 dark:bg-dark-b2 rounded-lg p-4 shadow-md overflow-y-auto">
          <h3 className="font-bold text-lg mb-2">History</h3>
          {history.length > 0 ? (
            <ul>
              {history.map((item, index) => (
                <li key={index} className="py-1 border-b border-b3 dark:border-dark-b3 text-sm">{item}</li>
              ))}
            </ul>
          ) : (
            <p className="text-gray-500 text-sm">No history yet.</p>
          )}
        </div>
      )}
    </div>
  );
};

export default CalculatorPage;
