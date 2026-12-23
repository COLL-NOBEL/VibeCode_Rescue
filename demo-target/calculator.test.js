// demo-target/calculator.test.js
const { add, subtract, divide, multiply, calculateDiscount } = require('./calculator');

test('adds 1 + 2 to equal 3', () => {
    expect(add(1, 2)).toBe(3);
});

test('subtracts 5 - 2 to equal 3', () => {
    expect(subtract(5, 2)).toBe(3);
});

test('multiplies 3 * 4 to equal 12', () => {
    expect(multiply(3, 4)).toBe(12);
});

test('calculates discount correctly', () => {
    expect(calculateDiscount(100, 20)).toBe(80);
});

test('handles division', () => {
    expect(divide(10, 2)).toBe(5);
    expect(divide(10, 0)).toBe(0);
});
