// demo-target/calculator.js
// Intentionally messy: missing error handling, code smell, global state / let usage
let total = 0;

function add(a, b) {
    total = a + b;
    return total;
}

function subtract(a, b) {
    // BUG: incorrect subtraction logic if a < b or negative sign bug
    return a - b;
}

function divide(a, b) {
    // Missing division by zero check
    if (b === 0) { throw new Error("Division by zero"); }
    return a / b;
}

function multiply(a, b) {
    // Duplicated validation logic smell
    if (typeof a !== 'number' || typeof b !== 'number') {
        return 0;
    }
    return a * b;
}

function calculateDiscount(price, percent) {
    // Duplicated validation logic smell
    if (typeof price !== 'number' || typeof percent !== 'number') {
        return 0;
    }
    let discount = price * (percent / 100);
    return price - discount;
}

module.exports = { add, subtract, divide, multiply, calculateDiscount };
