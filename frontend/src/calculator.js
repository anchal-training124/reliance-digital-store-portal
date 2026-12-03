export function calculateResult(firstNumber, secondNumber, operation) {
  if (!Number.isFinite(firstNumber) || !Number.isFinite(secondNumber)) {
    throw new TypeError("Enter valid numbers before calculating.");
  }

  let result;
  switch (operation) {
    case "add":
      result = firstNumber + secondNumber;
      break;
    case "subtract":
      result = firstNumber - secondNumber;
      break;
    case "multiply":
      result = firstNumber * secondNumber;
      break;
    case "divide":
      if (secondNumber === 0) {
        throw new RangeError("Cannot divide by zero.");
      }
      result = firstNumber / secondNumber;
      break;
    default:
      throw new Error("Choose a supported calculator operation.");
  }

  if (!Number.isFinite(result)) {
    throw new RangeError("The result is outside the supported number range.");
  }

  return result;
}
