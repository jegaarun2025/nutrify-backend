const express = require('express');
const router = express.Router();

const {food,search,addnewfood, foods}=require('../controllers/foodcontrollers');

const{middlewares,adminmiddleware} = require('../middlewares/authmiddleware');


router.get("/food",middlewares,foods)
router.get("/food/:name",middlewares,search)
router.post("/addnewfood",middlewares,adminmiddleware,addnewfood)

module.exports=router;