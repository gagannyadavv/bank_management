import mongoose, { Mongoose, Schema } from "mongoose";

const transactionSchema = new Schema({
    fromAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"accountModel",
        required:true,
        index:true
    },
    toAccount:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"accountModel",
        required:true,
        index:true
    },
    status:{
        type:String,
        enum:{
             values: ['PENDING', 'COMPLETED', 'FAILED', 'REVERSED'],
        }
    },
    amount:{
        type:Number,
        required:true,
        min:0
    },
    idempotencyKey:{
        type:String,
        required:true,
        unique:true,
        index:true
    }
    
},{timestamps:true})

const transactionModel = mongoose.model('transactionModel', transactionSchema)


export {transactionModel}