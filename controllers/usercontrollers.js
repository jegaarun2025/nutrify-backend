const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const userModel = require('../schema/userschema'); 

const register = (req,res)=>{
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
}

const login = async(req,res)=>{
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
}

const getUsers = async (req, res) => {
    try {
        const users = await userModel.find().select("-password");
        res.status(200).json(users);
    }
    catch (err) {
        res.status(500).json({ message: "Server Failed" });
    }
};

module.exports = {login,register,getUsers};