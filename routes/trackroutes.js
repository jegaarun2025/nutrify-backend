const express = require('express');
const router = express.Router()

const{addfoodtrack,trackfood,addtrackbydate}=require("../controllers/trackcontrollers")
const{middlewares,adminmiddleware}=require('../middlewares/authmiddleware')

router.post("/addfoodtrack",middlewares,addfoodtrack)
router.get("/trackfood/:id",middlewares,trackfood)
router.post("/addtrackbydate/:id/:date",middlewares,addtrackbydate)

module.exports=router;

