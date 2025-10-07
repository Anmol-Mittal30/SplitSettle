// Import necessary packages
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();
const path = require('path');
const paypal = require('@paypal/checkout-server-sdk');

const Split = require('./models/Split');

// Initialize Express app
const app = express();
const PORT = process.env.PORT || 3000;

// --- PayPal Client Setup ---
// Forcing Sandbox environment for the portfolio project
const Environment = paypal.core.SandboxEnvironment;
const paypalClient = new paypal.core.PayPalHttpClient(new Environment(
    process.env.PAYPAL_CLIENT_ID,
    process.env.PAYPAL_CLIENT_SECRET
));

// Middleware
app.use(cors());
app.use(express.json());
// We are removing express.static and will handle routes manually for robustness

// --- Database Connection ---
main()
    .then(() => {
        console.log("Successfully connected to MongoDB!");
    })
    .catch((err) => {
        console.error("Connection error", err);
        process.exit(1);
    });

async function main() {
    await mongoose.connect(process.env.MONGO_URI);
}


// --- API Routes (These come first) ---

// POST Route: To create and save a new split event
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
        console.error("Error creating split:", error);
        res.status(500).json({ message: "Server error while creating split." });
    }
});

// GET Route: To retrieve a specific split event by its ID
app.get('/api/split/:id', async (req, res) => {
    try {
        const split = await Split.findById(req.params.id);
        if (!split) return res.status(404).json({ message: "Split event not found." });
        res.status(200).json(split);
    } catch (error) {
        console.error("Error fetching split:", error);
        res.status(500).json({ message: "Server error while fetching split." });
    }
});


// --- PAYMENT API ROUTES ---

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
            purchase_units: [{ amount: { currency_code: 'USD', value: amount } }]
        });
        const order = await paypalClient.execute(request);
        res.status(201).json({ orderID: order.result.id });
    } catch (err) {
        console.error("Failed to create order:", err);
        res.status(500).json({ message: "Failed to create order." });
    }
});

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


// --- EXPLICIT FRONTEND SERVING (The Fix) ---
// These routes handle serving all your frontend files.

// Serve the main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Serve the shareable split page
app.get('/split/:id', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'split.html'));
});

// Serve the CSS file
app.get('/style.css', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'style.css'));
});

// Serve the main JS file
app.get('/script.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'script.js'));
});

// Serve the split page JS file
app.get('/split.js', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'split.js'));
});


// Start the server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

