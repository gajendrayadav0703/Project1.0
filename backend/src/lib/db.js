import mongoose from "mongoose"
import {ENV} from "./env.js"

export const connectDB = async() => {
    try{
     const conn = await mongoose.connect(ENV.DB_URL)
     console.log("connected to MongoDB:",conn.connection.host);
    } catch (error){
        console.error("Error connecting to MOngoDB", error)
        process.exit(1) // 0 means success 1 means failur  e
    }
}