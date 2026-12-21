// demo-target/orderProcessor.js
function processOrder(orderData) {
    if (!orderData) {
        return { success: false, error: 'No data' };
    }

    var parsed;
    try {
        parsed = JSON.parse(orderData);
    } catch (e) {
        console.log("Error parsing order", e);
        return { success: false, error: 'Invalid JSON' };
    }

    var total = 0;
    for (var i = 0; i < parsed.items.length; i++) {
        var item = parsed.items[i];
        total += item.price * item.quantity;
    }

    var tax = total * 0.15;
    var finalAmount = total + tax;

    if (finalAmount > 1000) {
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
    console.log("Processing refund for order " + orderId + " amount " + amount);
    return true;
}

module.exports = { processOrder, processRefund };
