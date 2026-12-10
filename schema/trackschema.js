
const mongoose = require('mongoose');

let trackschema = mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"users",
        required:[true,"UserId is Mandatory"]
    },
    foodId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"foods",
        required:[true,"FoodId is Mandatory"]
    },
    date:{
        type:String,
        default:new Date().toLocaleDateString()
    },
    quantity:{
        type:Number,
        required:[true,"Quantity is Mandatory"]
    }
},{timestamps:true})

let trackModel = mongoose.model("tracks",trackschema)

module.exports = trackModel;
