import { StreamChat } from "stream-chat";
import { ENV } from "./env.js";

const apiKey = ENV.STREAM_API_KEY;
const apiSecret = ENV.STREAM_API_SECRET;

if(!apiKey || !apiSecret){
    console.error("STREAM_API_KEY OR STREAM_API_SECRET IS MISSING");
}

export const chatClient = StreamChat.getInstance(apiKey, apiSecret);

export const upsertStreamUser = async(userData) => {
    try {
        await chatClient.upsertUser(userData) // upsert means where we can create or update the data
        console.log("Stream user upserted successfully:", userData)
    } catch (error) {
        console.error("Error upserting Stream user:", error)
    }
}

export const deleteStreamUser = async(userData) => {
    try {
        await chatClient.deleteUser([userId]) 
        console.log("Stream user deleted successfully:", userId)
    } catch (error) {
        console.error("Error deleting Stream user:", error)
    }
}

//todo: add another method to generate tokens