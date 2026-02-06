const mongoose = require('mongoose');

const ItemSchema = new mongoose.Schema({
    type: { type: String, required: true },
    category: { type: String,required:true },
    image: { type: String, required: true },
    uploader: { type: String, required: true },
    description: { type: String }, 
    date: { type: String, default: () => new Date().toLocaleString() },
    contact: { type: String ,default:""}
});

module.exports = mongoose.model('Item', ItemSchema);