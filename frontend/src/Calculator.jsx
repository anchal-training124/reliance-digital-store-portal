import React, { useState } from "react";
import { calculateResult } from "./calculator.js";
import "./Calculator.css";

const operationSymbols = {
  add: "+",
  subtract: "−",
  multiply: "×",
  divide: "÷",
};

function formatNumber(value) {
  return value === 0 ? "0" : Number(value.toPrecision(12)).toString();
}

export default function Calculator() {
  const [displayValue, setDisplayValue] = useState("0");
  const [storedValue, setStoredValue] = useState(null);
  const [pendingOperation, setPendingOperation] = useState(null);
  const [shouldStartNewEntry, setShouldStartNewEntry] = useState(false);
  const [expression, setExpression] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  function showCalculationError(error) {
    setDisplayValue("Error");
    setStoredValue(null);
    setPendingOperation(null);
    setShouldStartNewEntry(true);
    setExpression("");
    setErrorMessage(
      error instanceof Error ? error.message : "The calculation could not be completed."
    );
  }

  function enterDigit(digit) {
    const nextValue =
      shouldStartNewEntry || displayValue === "0" ? digit : `${displayValue}${digit}`;
    if (nextValue.replace(/[.-]/g, "").length > 16) {
      return;
    }

    setDisplayValue(nextValue);
    setShouldStartNewEntry(false);
    setErrorMessage("");
  }

  function enterDecimal() {
    if (shouldStartNewEntry || displayValue === "Error") {
      setDisplayValue("0.");
      setShouldStartNewEntry(false);
      setErrorMessage("");
      return;
    }
    if (!displayValue.includes(".")) {
      setDisplayValue(`${displayValue}.`);
    }
  }

  function chooseOperation(operation) {
    if (displayValue === "Error") {
      return;
    }

    const currentValue = Number(displayValue);
    let nextStoredValue = storedValue;

    if (storedValue !== null && pendingOperation && !shouldStartNewEntry) {
      try {
        nextStoredValue = calculateResult(storedValue, currentValue, pendingOperation);
        setDisplayValue(formatNumber(nextStoredValue));
      } catch (error) {
        showCalculationError(error);
        return;
      }
    } else if (nextStoredValue === null) {
      nextStoredValue = currentValue;
    }

    setStoredValue(nextStoredValue);
    setPendingOperation(operation);
    setShouldStartNewEntry(true);
    setExpression(`${formatNumber(nextStoredValue)} ${operationSymbols[operation]}`);
    setErrorMessage("");
  }

  function completeCalculation() {
    if (storedValue === null || pendingOperation === null) {
      return;
    }

    const rightValue = Number(displayValue);
    try {
      const result = calculateResult(storedValue, rightValue, pendingOperation);
      setDisplayValue(formatNumber(result));
      setExpression(
        `${formatNumber(storedValue)} ${operationSymbols[pendingOperation]} ${formatNumber(rightValue)} =`
      );
      setStoredValue(null);
      setPendingOperation(null);
      setShouldStartNewEntry(true);
      setErrorMessage("");
    } catch (error) {
      showCalculationError(error);
    }
  }

  function clearCalculator() {
    setDisplayValue("0");
    setStoredValue(null);
    setPendingOperation(null);
    setShouldStartNewEntry(false);
    setExpression("");
    setErrorMessage("");
  }

  function deleteLastDigit() {
    if (shouldStartNewEntry || displayValue === "Error") {
      setDisplayValue("0");
      setShouldStartNewEntry(false);
      setErrorMessage("");
      return;
    }

    const nextValue = displayValue.slice(0, -1);
    setDisplayValue(nextValue === "" || nextValue === "-" ? "0" : nextValue);
  }

  function toggleSign() {
    if (displayValue === "0" || displayValue === "Error") {
      return;
    }
    setDisplayValue(
      displayValue.startsWith("-") ? displayValue.slice(1) : `-${displayValue}`
    );
    setShouldStartNewEntry(false);
  }

  function enterPercentage() {
    if (displayValue === "Error") {
      return;
    }
    setDisplayValue(formatNumber(Number(displayValue) / 100));
    setShouldStartNewEntry(false);
  }

  const keys = [
    { label: "AC", action: clearCalculator, kind: "utility", ariaLabel: "Clear all" },
    { label: "⌫", action: deleteLastDigit, kind: "utility", ariaLabel: "Delete last digit" },
    { label: "%", action: enterPercentage, kind: "utility", ariaLabel: "Percent" },
    { label: "÷", action: () => chooseOperation("divide"), kind: "operator", operation: "divide" },
    { label: "7", action: () => enterDigit("7"), kind: "number" },
    { label: "8", action: () => enterDigit("8"), kind: "number" },
    { label: "9", action: () => enterDigit("9"), kind: "number" },
    { label: "×", action: () => chooseOperation("multiply"), kind: "operator", operation: "multiply" },
    { label: "4", action: () => enterDigit("4"), kind: "number" },
    { label: "5", action: () => enterDigit("5"), kind: "number" },
    { label: "6", action: () => enterDigit("6"), kind: "number" },
    { label: "−", action: () => chooseOperation("subtract"), kind: "operator", operation: "subtract" },
    { label: "1", action: () => enterDigit("1"), kind: "number" },
    { label: "2", action: () => enterDigit("2"), kind: "number" },
    { label: "3", action: () => enterDigit("3"), kind: "number" },
    { label: "+", action: () => chooseOperation("add"), kind: "operator", operation: "add" },
    { label: "±", action: toggleSign, kind: "utility", ariaLabel: "Change sign" },
    { label: "0", action: () => enterDigit("0"), kind: "number" },
    { label: ".", action: enterDecimal, kind: "number", ariaLabel: "Decimal point" },
    { label: "=", action: completeCalculation, kind: "equals", ariaLabel: "Equals" },
  ];

  return (
    <main className="calculator-page">
      <div className="calculator-layout">
        <header className="calculator-header">
          <a className="calculator-back-link" href="/">
            <span aria-hidden="true">←</span> Back to Store Operations
          </a>
          <div className="calculator-brand" aria-label="Reliance Digital store tools">
            <span className="calculator-brand-mark" aria-hidden="true">RD</span>
            <span>STORE TOOLS</span>
          </div>
          <h1>Calculator</h1>
          <p>Quick calculations for store operations</p>
        </header>

        <section className="calculator-card" aria-label="Calculator">
          <div className="calculator-screen">
            <p className="calculator-expression" aria-live="polite">
              {expression || "\u00a0"}
            </p>
            <output className="calculator-display" aria-label={`Display: ${displayValue}`}>
              {displayValue}
            </output>
            {errorMessage && <p className="calculator-error" role="alert">{errorMessage}</p>}
          </div>

          <div className="calculator-keypad" role="group" aria-label="Calculator keypad">
            {keys.map((key) => (
              <button
                key={key.label}
                type="button"
                className={`calculator-key calculator-key--${key.kind}`}
                aria-label={key.ariaLabel ?? key.label}
                aria-pressed={key.operation ? pendingOperation === key.operation : undefined}
                onClick={key.action}
              >
                {key.label}
              </button>
            ))}
          </div>
        </section>

        <p className="calculator-footer">Four operations, one simple workspace.</p>
      </div>
    </main>
  );
}
