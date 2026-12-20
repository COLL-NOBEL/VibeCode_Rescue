// demo-target/orderProcessor.test.js
const { processOrder, processRefund } = require('./orderProcessor');

test('processes valid order', () => {
    const orderStr = JSON.stringify({
        id: 'ORD-101',
        items: [
            { price: 100, quantity: 2 },
            { price: 50, quantity: 4 }
        ]
    });
    const res = processOrder(orderStr);
    expect(res.success).toBe(true);
    expect(res.orderId).toBe('ORD-101');
    expect(res.totalAmount).toBeGreaterThan(0);
});

test('handles invalid order json', () => {
    const res = processOrder('bad-json');
    expect(res.success).toBe(false);
});

test('processes refund', () => {
    expect(processRefund('ORD-101', 50)).toBe(true);
});
