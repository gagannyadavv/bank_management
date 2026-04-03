import mongoose, { Schema } from "mongoose";

const ledgerSchema = new Schema({
    account:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"accountModel",
        required:true,
        immutable:true,
        index:true
    },
    amount:{
        type:Number,
        required:true,
        immutable:true
    },
    transaction:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"transactionModel",
        required:true,
        index:true,
        immutable:true
    },
    type:{
        type:String,
        enum:{
            values:['CREDIT','DEBIT']
        },
        required:true,
        immutable:true
    }
})

function preventLedgerModification(){
    throw new Error("Ledger enteries can not be deleted or updated!!")
}

ledgerSchema.pre('findOneAndDelete', preventLedgerModification)
ledgerSchema.pre('findOneAndReplace', preventLedgerModification)
ledgerSchema.pre('findOneAndUpdate', preventLedgerModification)
ledgerSchema.pre('deleteOne', preventLedgerModification)
ledgerSchema.pre('remove', preventLedgerModification)
ledgerSchema.pre('deleteMany', preventLedgerModification)
ledgerSchema.pre('updateMany', preventLedgerModification)
ledgerSchema.pre('updateOne', preventLedgerModification)


const ledgerModel = mongoose.model("ledgerModel",ledgerSchema)


export {ledgerModel}