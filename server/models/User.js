const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },
    email: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        validate: {
            validator: function (v) {
                return /^[a-zA-Z0-9._%+-]+@dtu\.ac\.in$/.test(v) || /^[a-zA-Z0-9._%+-]+@.*\.dtu\.ac\.in$/.test(v);
            },
            message: props => `${props.value} is not a valid DTU email!`
        }
    },
    password: {
        type: String,
        required: true
    },
    branch: {
        type: String,
        required: true
    },
    year: {
        type: String,
        required: true,
        enum: ['1st', '2nd', '3rd', '4th', 'Alumni']
    },
    profilePic: {
        type: String,
        default: ''
    },
    rating: {
        type: Number,
        default: 0
    },
    completedGigs: {
        type: Number,
        default: 0
    },
    createdAt: {
        type: Date,
        default: Date.now
    }
});

module.exports = mongoose.model('User', userSchema);
