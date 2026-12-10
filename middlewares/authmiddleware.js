const jwt = require('jsonwebtoken');

const middlewares = (req,res,next)=>{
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

const adminmiddleware = (req,res,next)=>{
    if(req.user.role != "admin"){
        res.status(401).send("Only Admins Are Allowed")
    }
    else{
       next()
    }
}

module.exports = {middlewares,adminmiddleware};