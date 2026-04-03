import { model } from "mongoose";
import { userModel } from "../models/user.models.js";
import { accountModel } from "../models/account.model.js";
import jwt from "jsonwebtoken";
import { tokenBlackListModel } from "../models/blacklist.model.js";

async function userRegisterController(req , res){
    const{name ,email , password} = req.body

    const isExists = await userModel.findOne({
        email:email
    })
    if(isExists){
        res.status(422).json({
            message:"user already exists!!"
        })
        
    }

    const user = await userModel.create({
        email , password , name
    })
    await accountModel.create({
        user: user._id
    });

    const token = jwt.sign({userId:user._id} , process.env.JWT_SECRET , {expiresIn:"3d"})
    res.cookie("token",token)
    res.status(200).json({
        user:{
            _id:user._id,
            email:user.email,
            name:user.name

        },
        token
    })
}

async function loginController(req, res){
    const {email , password} = req.body
    const user = await userModel.findOne({email:email}).select("+password")
    if(!user){
        return res.status(400).json({
            message:"User not found!!"
        })
    }
    const isValidPassword =  await user.comparePassword(password)
    if(!isValidPassword){
        return res.status(400).json({
            message:"Wrong password"
        })
    }
    const token = jwt.sign(
        { userId: user._id },   // ✅ FIXED
        process.env.JWT_SECRET,
        { expiresIn: "3d" }
      );
    res.status(200).json({
       user:{
        _id:user._id,
        email:user.email,
        name:user.name
       },token
    })
}

async function userLogoutController(req, res) {
    const token = req.cookies.token || req.headers.authorization?.split(" ")[ 1 ]

    if (!token) {
        return res.status(200).json({
            message: "User logged out successfully"
        })
    }



    await tokenBlackListModel.create({
        token: token
    })

    res.clearCookie("token")

    res.status(200).json({
        message: "User logged out successfully"
    })

}
export {userRegisterController , loginController , userLogoutController}
