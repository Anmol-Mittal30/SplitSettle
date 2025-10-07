
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const paypal = require('@paypal/checkout-server-sdk');

const Split = require('./models/Split');

const app = express();
const PORT = process.env.PORT || 3000;

// --- PayPal Client Setup ---
const Environment = paypal.core.SandboxEnvironment;
const paypalClient = new paypal.core.PayPalHttpClient(new Environment(
    process.env.PAYPAL_CLIENT_ID,
    process.env.PAYPAL_CLIENT_SECRET
));

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static('public'));



const Mongo_URL = process.env.MONGO_URI ;
// const Mongo_URL = process.env.MONGO_URI || 'mongodb://localhost:27017/paypal-splitter';
main()
    .then(() => {
        console.log("Connected to Db");
    })
    .catch((err) => {
        console.log(err);
    })

async function main() {
    await mongoose.connect(Mongo_URL);
}

// --- API Routes ---

// Post  Route: To create and save a new split event
app.post('/api/split', async (req, res) => {
    try {
        const { title, billTotal, tipPercentage, participants } = req.body;
        if (!title || !billTotal || !participants || participants.length === 0) {
            return res.status(400).json({ message: "Missing required fields." });
        }
        const numPeople = participants.length;
        const totalAmount = billTotal * (1 + (tipPercentage / 100));
        const amountPerPerson = totalAmount / numPeople;
        const newSplit = new Split({ title, billTotal, tipPercentage, amountPerPerson, participants });
        const savedSplit = await newSplit.save();
        res.status(201).json({ id: savedSplit._id });
    } catch (error) {
        res.status(500).json({ message: "Server error while creating split." });
    }
});

// Get Route: To retrieve a specific split event by its ID
app.get('/api/split/:id', async (req, res) => {
    try {
        const split = await Split.findById(req.params.id);
        if (!split) return res.status(404).json({ message: "Split event not found." });
        res.status(200).json(split);
    } catch (error) {
        res.status(500).json({ message: "Server error while fetching split." });
    }
});


// --- NEW PAYMENT API ROUTES ---

// POST Route: Create a PayPal Order
app.post('/api/paypal/create-order', async (req, res) => {
    const { splitId, participantId } = req.body;
    try {
        const split = await Split.findById(splitId);
        if (!split) return res.status(404).json({ message: 'Split not found' });

        const amount = split.amountPerPerson.toFixed(2);

        const request = new paypal.orders.OrdersCreateRequest();
        request.prefer("return=representation");
        request.requestBody({
            intent: 'CAPTURE',
            purchase_units: [{
                amount: {
                    currency_code: 'USD',
                    value: amount
                }
            }]
        });
        const order = await paypalClient.execute(request);
        res.status(201).json({ orderID: order.result.id });
    } catch (err) {
        console.error("Failed to create order:", err);
        res.status(500).json({ message: "Failed to create order." });
    }
});

// Post  Route->  Capture a PayPal Order and update database
app.post('/api/paypal/capture-order', async (req, res) => {
    const { orderID, splitId, participantId } = req.body;
    const request = new paypal.orders.OrdersCaptureRequest(orderID);
    request.requestBody({});

    try {
        await paypalClient.execute(request);
        await Split.updateOne(
            { "_id": splitId, "participants._id": participantId },
            { "$set": { "participants.$.isPaid": true } }
        );
        res.status(200).json({ status: 'success' });
    } catch (err) {
        console.error("Failed to capture order:", err);
        res.status(500).json({ message: "Failed to capture order." });
    }
});

// Post  Route-> Handle the "Fake" Simulated Payment
app.post('/api/split/:splitId/participant/:participantId/mark-paid', async (req, res) => {
    const { splitId, participantId } = req.params;
    try {
        await Split.updateOne(
            { "_id": splitId, "participants._id": participantId },
            { "$set": { "participants.$.isPaid": true } }
        );
        res.status(200).json({ status: 'success' });
    } catch (err) {
        console.error("Failed to mark as paid:", err);
        res.status(500).json({ message: "Failed to update status." });
    }
});


// --- Frontend Serving ---
app.get('/split/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'split.html'));
});

// Server Start
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});