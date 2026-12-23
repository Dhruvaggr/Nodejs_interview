const user = require("../models/User");
// Get all users
const getUsers = async(req,res)=>{
    try{

        const users = await user.find();
        res.status(200).json({
                success: true,
                data: users
        });
    }
    catch(error){
        res.status(500).json({
            success: false,
            message: error.message
        })

    }
}                                                                                          
// Create a User
const createUser = async(req,res)=>{

        try{
             const users = await user.create(req.body);
             res.status(201).json(
                {
                    success:true,
                    inserted_id: users._id,
                    data: users

                }
             )
        }
        catch(error)
        {
            res.status(500).json({
                        success: false,
                        message: error.message
                    })
        }
} 
module.exports = {getUsers,createUser};