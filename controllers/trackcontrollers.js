const trackModel = require('../schema/trackschema');

const addfoodtrack = async(req,res)=>{
    let userData = req.body;
    try{
        let data = await trackModel.create(userData);
        res.status(201).send({"message":"food item is added to your track"})
    }
    catch(err){
        res.status(500).send({"message":"server is failed"})
        console.log(err)
    }
}

const trackfood = async(req,res)=>{
    let id = req.params.id;
    try{
        let data = await trackModel.findOne({userId:id})
        res.status(200).send(data)
    }
    catch(err){
        res.status(500).send({"message":"server is failed"})
        console.log(err)
    }
}

const addtrackbydate =  async (req, res) => {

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
}

module.exports = {addfoodtrack,trackfood,addtrackbydate};