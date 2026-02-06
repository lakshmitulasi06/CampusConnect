const mongoose = require('mongoose');
const UserSchema = new mongoose.Schema({
    username: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    otp: { type: String },
    // New Fields
    branch: { type: String, default: "" },
    year: { type: String, default: "" },
    contact: { type: String, default: "" }
});
module.exports = mongoose.model('User', UserSchema);