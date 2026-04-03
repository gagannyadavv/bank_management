import mongoose, { Types } from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema({
    email:{
        type:String,
        required:[true ,"Email is required !!"],
        trim:true,
        lowercase:true,
        match:[/^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/ , "Invalid email address!"],
        unique:[true, "email already exists!"]
    },
    name:{
        type:String,
        required:[true , " name is required !!"]

    },
    password:{
        type:String,
        required:[true , "password is required!"],
        minLength:[6,"minimum 6 characters required!"],
        select:false
    },
    systemUser:{
        type:Boolean,
        default:false,
        // immutable:false,
        select:false
    }
    
    
},{timestamps:true})

userSchema.pre("save",async function(){
    if(!this.isModified("password")){
        return;
    }
    this.password = await bcrypt.hash(this.password,10)
})

userSchema.methods.comparePassword = async function(password){
    return await bcrypt.compare(password , this.password)
}

// const userModel = mongoose.model("user" , userSchema)

export const userModel = mongoose.model("User", userSchema);