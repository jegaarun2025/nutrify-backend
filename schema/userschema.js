const mongoose = require('mongoose');

let userschema = mongoose.Schema({
    name:{
        type:String,
        required:[true,"Name Is Required"],
        minlength:[2,"Atleast 2 char needed for name"]
    },
    age:{
        type:Number,
        required:[true,"Age Is Required"],
        min:[16,"Atleast age should be 16"]
    },
    email:{
        type:String,
        unique:[true,"Email Already Registered"],
        required:[true,"Please Pass Email"],
    },
    password:{
        type:String,
        required:[true,"Password Is Required"],
        minlength:[8,"Min 8 char are Required"]
    },
    height:{
        type:Number,
        required:[true,"Height Is Required"]
    },
    weight:{
        type:Number,
        required:[true,"Weight Is Required"]
    },
    role:{
        type:String,
        required:[true,"Role Field Is Required"],
        enum:["user","admin"]
    }
},{timestamps:true})

let userModel = mongoose.model("users",userschema);


module.exports = userModel;