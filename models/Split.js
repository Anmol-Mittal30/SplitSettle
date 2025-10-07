const mongoose = require('mongoose');

const participantSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    paypalUser: {
        type: String,
        required: true,
        trim: true
    },
    isPaid: {
        type: Boolean,
        default: false
    }
});

const splitSchema = new mongoose.Schema({
    title: {
        type: String,
        required: true,
        trim: true
    },
    billTotal: {
        type: Number,
        required: true
    },
    tipPercentage: {
        type: Number,
        default: 10
    },
    amountPerPerson: {
        type: Number,
        required: true
    },
    participants: [participantSchema],
    createdAt: {
        type: Date,
        default: Date.now
    }
});


module.exports = mongoose.model('Split', splitSchema);
