import { app } from "./src/app.js";
import path from 'path'
import dotenv from "dotenv";
dotenv.config({
   path:path.resolve('./.env')
})
import { connectTodb } from "./src/database/db.js";


connectTodb()
app.listen(3000 , ()=>{
    console.log("Hello world!");
    
})