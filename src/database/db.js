import mongoose from "mongoose";


function connectTodb(){
    mongoose.connect(process.env.MONGODB_URL)
    .then(()=>{
        console.log(`mongodb connected succesfully!`);
        
    })
    .catch((error)=>{
        console.log("Error while connecting to db!!");
        console.log(error);
        
        process.exit(1)
        
    })
}

export {connectTodb}