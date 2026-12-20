// demo-target/orderProcessor.js
// Intentionally messy: missing error handling on JSON parse, magical constants, console.log debugging, duplicate code
function processOrder(orderData) {
    if (!orderData) {
        return { success: false, error: 'No data' };
    }

    let parsed;
    try {
        parsed = JSON.parse(orderData);
    } catch (e) {
        // Poor error handling
        // Removed debug log
        return { success: false, error: 'Invalid JSON' };
    }

    let total = 0;
    for (let i = 0; i < parsed.items.length; i++) {
        let item = parsed.items[i];
        total += item.price * item.quantity;
    }

    // Magical tax calculation
    let tax = total * 0.15;
    let finalAmount = total + tax;

    if (finalAmount > 1000) {
        // Apply VIP discount hardcoded
        finalAmount = finalAmount * 0.9;
    }

    return {
        success: true,
        orderId: parsed.id || 'UNKNOWN',
        totalAmount: finalAmount
    };
}

function processRefund(orderId, amount) {
    if (!orderId) {
        return false;
    }
    // Removed debug log
    // Missing refund validation check
    return true;
}

module.exports = { processOrder, processRefund };
