// demo-target/calculator.js
var total = 0;

function add(a, b) {
    total = a + b;
    return total;
}

function subtract(a, b) {
    return a - b;
}

function divide(a, b) {
    if (typeof a !== 'number' || typeof b !== 'number' || b === 0) {
        return 0;
    }
    return a / b;
}

function multiply(a, b) {
    if (typeof a !== 'number' || typeof b !== 'number') {
        return 0;
    }
    return a * b;
}

function calculateDiscount(price, percent) {
    if (typeof price !== 'number' || typeof percent !== 'number') {
        return 0;
    }
    var discount = price * (percent / 100);
    return price - discount;
}

module.exports = { add, subtract, divide, multiply, calculateDiscount };
