import { StreamChat } from "stream-chat";
import { StreamClient } from "@stream-io/node-sdk";
import { ENV } from "./env.js";

const apiKey = ENV.STREAM_API_KEY;
const apiSecret = ENV.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
    throw new Error("STREAM_API_KEY or STREAM_API_SECRET is missing");
}

export const streamClient = new StreamClient(apiKey, apiSecret); // will be used for video calls
export const chatClient = StreamChat.getInstance(apiKey, apiSecret); // this is for chat features


// Create or update a user on Stream
export const upsertStreamUser = async (userData) => {
    try {
        await chatClient.upsertUsers([userData]);

        console.log(
            "Stream user upserted successfully:",
            userData.id
        );
    } catch (error) {
        console.error("Error upserting Stream user:", error);
        throw error;
    }
};

// Delete a user from Stream
export const deleteStreamUser = async (userId) => {
    try {
        await chatClient.deleteUsers({
           user_ids : [userId]
        }
        );

        console.log("Stream user deleted successfully:", userId);
    } catch (error) {
        console.error("Error deleting Stream user:", error);
        throw error;
    }
};

// Generate a Stream token for frontend authentication
export const generateStreamToken = (userId) => {
    return chatClient.generateUserToken({
        user_id: userId
    });
};
