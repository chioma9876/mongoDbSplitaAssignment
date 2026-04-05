// Import mongoose
const mongoose = require('mongoose');

const groupSchema = new mongoose.Schema({
    // Reference One to One
    groupOwnerId: {
        // type: mongoose.Schema.Types.ObjectId,
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'users',
        required: true
    },
    // Reference One to Many
    groupMembersId: [{
        type: mongoose.SchemaTypes.ObjectId,
        ref: 'users'
    }],
    groupName: {
        type: String,
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    contributionFrequency: {
        type: Number,
        required: true
    },
    payoutFrequency: {
        type: Number,
        required: true
    },
    description: {
        type: String,
        required: true
    },
    totalMembers: {
        type: Number,
        required: true
    },
    bankName: {
        type: String,
    },
    bankAccount: {
        type: Number,
    },
}, {timestamps: true});

const groupModel = mongoose.model('groups', groupSchema);

module.exports = groupModel;