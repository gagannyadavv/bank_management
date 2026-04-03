import { accountModel } from "../models/account.model.js";


async function createAccount(req, res){
    console.log(req.user);
    const user = req.user
    if (!req.user) {
        return res.status(401).json({
            message: "User not authenticated"
        });}
    

    const account = await accountModel.create({
        user:req.user._id
    })
   
    res.status(200).json({
        message:"Account created!!"
        
    })



}

async function getUserAccountsController(req, res) {

    // console.log("REQ.USER:", req.user);

    const allAccounts = await accountModel.find();
    // console.log("ALL ACCOUNTS:", allAccounts);

    const accounts = await accountModel.find({
        user: req.user._id
    });

    // console.log("FILTERED ACCOUNTS:", accounts);

    res.status(200).json({ accounts });
}

async function getBalanceController(req,res){
    const {accountId} = req.params

    const account = await accountModel.findOne({
        _id:accountId,
        user : req.user._id

    })
    if(!account){
        return  res.status(400).json({
            message:"you can fetch balance of you own account only!!"
        })
    }
    const balance = await account.getBalance();
    res.status(200).json({
        accountId:account._id,
        balance:balance
    })

}

export {createAccount , getBalanceController,getUserAccountsController}