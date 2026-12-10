const foodModel = require('../schema/foodschema');

const foods = async (req,res)=>{
    // res.send("Loading all food test")
    try{
        let data = await foodModel.find()
        res.send(data)
    }
    catch(err){
        console.log(err)
    }
}


const search = async(req,res)=>{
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
}

let addnewfood = async(req,res)=>{
    let userData = req.body;
    try{
        let data = await foodModel.create(userData);
        res.status(201).send({"message":"New Dish is Added Successfully"})
    }
    catch(err){
        res.status(500).send({"message":"server is failed"})
        console.log(err)
    }
}

module.exports = {foods,search,addnewfood};