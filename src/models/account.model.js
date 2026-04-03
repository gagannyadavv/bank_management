import mongoose, { Schema } from "mongoose";
import { ledgerModel } from "./ledger.model.js";

const accountSchema = new Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "userModel", // must match your model name
        required: [true, "account must have a user!!"],
        index: true
    },
    status: {
        type: String,
        enum: ["Active", "Frozen", "Deactive"],
        default: "Active"
    },
    currency: {
        type: String,
        required: true,
        default: "INR"
    }
}, { timestamps: true });

accountSchema.index({ user: 1, status: 1 });


accountSchema.methods.getBalance = async function(){

    const balanceData = await ledgerModel.aggregate([
        {$match:{account:this._id}},
        {
            $group:{
                _id:null,
                totalDebit:{
                    $sum:{
                        $cond:[
                            {$eq:["$type" , "Debit"]},
                            "$amount",
                            0
                        ]
                    }
                },
                totalCredit:{
                    $sum:{
                        $cond:[
                            {$eq:["$type" , "Credit"]},
                            "$amount",
                            0
                        ]
                    }
                }
            }
        },
        {
            $project:{
                _id:0,
                balance:{$subtract:["$totalCredit" , "$totalDebit"]}
            }
        }
    ])

   if(balanceData.length === 0){
    return 0
   }
   return balanceData[0].balance
    



}

const accountModel = mongoose.model("accountModel", accountSchema);

export { accountModel };