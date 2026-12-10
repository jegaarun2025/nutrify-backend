const express = require('express');
const helmet = require('helmet');
const cors=require('cors')

const userroutes = require('./routes/userroutes');
const trackroutes = require('./routes/trackroutes');
const foodroutes = require('./routes/foodroutes');

//CREATING SERVER
const app=express()
//APPLYING MIDDLEWARE ANS SEARCH TO ALL ROUTES
app.use(express.json());
app.use(helmet());
app.use(cors());

//ROUTES
app.use("/api/users",userroutes);
app.use("/api/track",trackroutes);
app.use("/api/foods",foodroutes);

module.exports=app;
