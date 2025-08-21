const mongoose = require('mongoose')
const menuSchema = new mongoose.Schema({
    recipe:{
        type:String,
        required:true,
        unique:true
    },
    price:{
        type:Number,
        required:true
    },
    description:{
        type:String
    },
    ratings:{
        type:Number
    }
});

const menuModel = mongoose.model("menu", menuSchema);

module.exports = menuModel