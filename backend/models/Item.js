const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    type: { type: String, required: true },
    image: { type: String, required: true },
    uploader: { type: String, required: true },
    description: { type: String }, // <--- MUST HAVE THIS
    date: { type: String, default: () => new Date().toLocaleString() }
});

module.exports = mongoose.model('Item', ItemSchema);