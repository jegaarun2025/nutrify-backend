const express = require('express');
const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('./schema/userschema');
const foodModel = require('./schema/foodschema');
const trackModel = require('./schema/trackschema');
require('dotenv').config();
const helmet = require('helmet');
const limiter = require('express-rate-limit');
const cors = require('cors');

//CREATING A SERVER
const app = express();
app.use(express.json())
// app.use(middleware)
app.use(helmet())
app.use(cors())

const rateLimit=limiter.rateLimit({
    windowMs:5*60*1000,
    limit:5,
    message:"please try after 5 minutes "
})
app.use("/login",rateLimit)
app.use("/register",rateLimit)

//MIDDLEWARE
function middleware(req,res,next){
    let auth = req.headers.authorization
    if(!auth){
        res.status(401).send({"message":"Unauthorized User"})
    }
    else{
        let token = auth.split(" ")[1];
        if(!token){
            res.status(401).send({"message":"Unauthorized User"})
        }
        else{
            jwt.verify(token,process.env.secret_Key,(err,sucess)=>{
                if(sucess){
                    req.user = sucess;
                    console.log(sucess)
                    next()
                }
                else{
                    res.status(401).send({"message":"Invalid Token"})
                }
            })
        }
    }
}

//AUTH MIDDLEWARE
function Authmiddleware(req,res,next){
    if(req.user.role != "admin"){
        res.status(401).send("Only Admins Are Allowed")
    }
    else{
       next()
    }
}

//REGISTER ENDPOINTS
app.post('/register',async(req,res)=>{
let userCred = req.body;
try{
   bcrypt.hash(userCred.password,10,async(err,hpass)=>{
   if(hpass){
     userCred.password = hpass;
     let data =  await userModel.create(userCred)
     res.status(201).send({"message":"User Created Succesfully"})
   }
   })
}
catch(err){
    console.log(err)
}
})

//LOGIN ENDPOINT
app.post('/login',async(req,res)=>{
    let userCred = req.body;
    try{
        let data = await  userModel.findOne({email:userCred.email})
        if(!data){
            res.send({"message":"User Not Found"})
        }
        else{
            bcrypt.compare(userCred.password,data.password,(err,sucess)=>{
                if(sucess){
                    jwt.sign({_id:data._id,role:data.role,email:data.email},process.env.secret_Key,(err,token)=>{
                        if(token)
                        {
                            res.send({"message":"User Login Sucess","token":token})
                        }
                    })
                }
                else{
                   res.send({"message":"incorrect password"})
                }
            })
        }
    }
    catch(err){
        console.log(err)
    }
})

//FOODS ENDPOINT
app.get('/foods',middleware,async (req,res)=>{
    // res.send("Loading all food test")
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
})

//SEARCHING A SPECIFIC FOOD ITEM
app.get('/foods/:name',middleware,async(req,res)=>{
   let userFood=req.params.name;
   try{
    let data= await foodModel.find({name:{$regex:userFood,$options:'i'}})
    // res.status(200).send(data)
    if(!data){
       res.send(404).send({"message":"Food Item Not Found"})
   }
   else{
    res.status(200).send(data)
   }
   }
   catch(err){
    res.status(500).send({"message":"Server Failed To Load"})
    console.log(err)
   }
})

//USER ADDING FOOD DATA INTO TRACK
app.post('/addfoodTrack',middleware,async(req,res)=>{
    let userData = req.body;
    try{
        let data = await trackModel.create(userData);
        res.status(201).send({"message":"food item is added to your track"})
    }
    catch(err){
        res.status(500).send({"message":"server is failed"})
        console.log(err)
    }
})

//TRACKING MY FOOD I HAVE EATEN
app.get('/mytrack/:id',middleware,async(req,res)=>{
    let id = req.params.id;
    try{
        let data = await trackModel.findOne({userId:id})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"server is failed"})
        console.log(err)
    }
})

// Tracking My Food Based on User ID and Date
app.get("/mytrack/:id/:date",middleware, async (req, res) => {

    let Id = req.params.id;
    let date =  new Date(req.params.date);
    let stringDate = date.getDate()+"/"+(date.getMonth()+1)+"/"+date.getFullYear()    
    try {
        let data = await trackModel.find({userId: Id,date: stringDate}).populate('foodId').populate('userId')
        res.status(200).send(data);
    }
    catch (err) {
        res.status(500).send({ "message": "Server failed to load" });
        console.log(err);
    }
})

//USERS ENDPOINT
app.get('/users',middleware,Authmiddleware,async(req,res)=>{
    try{
        let data = await userModel.find()
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({ "message": "Server failed to load" });
        console.log(err);
    }
})

//UPDATE NEW DISH
app.post('/addnewdish',middleware,Authmiddleware,async(req,res)=>{
    let userData = req.body;
    try{
        let data = await foodModel.create(userData);
        res.status(201).send({"message":"New Dish is Added Successfully"})
    }
    catch(err){
        res.status(500).send({"message":"server is failed"})
        console.log(err)
    }
})

//CONNECTING TO DB
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("Connected To Database");
})
.catch(()=>{
    console.log(err);
})

//ASSISTING A PORT NUMBER
app.listen(process.env.port,()=>{
    console.log("Server is Running on port 3000");
})