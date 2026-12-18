const API_URL = 'http://127.0.0.1:3000';

async function request(path, options) {
    const response = await fetch(API_URL + path, options);

    if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
    }

    return await response.json();
}

export async function getEvents() {
    return await request('/events');
}

export async function getOrders() {
    return await request('/orders');
}

export async function createOrder(order) {
    return await request('/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order)
    });
}
