import { StreamClient } from "@stream-io/node-sdk";
import { ENV } from "./env.js";

const apiKey = ENV.STREAM_API_KEY;
const apiSecret = ENV.STREAM_API_SECRET;

if (!apiKey || !apiSecret) {
    throw new Error("STREAM_API_KEY or STREAM_API_SECRET is missing");
}

// One server-side client for BOTH Video and Chat
export const streamClient = new StreamClient(apiKey, apiSecret);

// Create or update a user on Stream
export const upsertStreamUser = async (userData) => {
    try {
        await streamClient.upsertUsers([userData]);

        console.log("Stream user upserted:", userData.id);
    } catch (error) {
        console.error("Error upserting Stream user:", error);
        throw error;
    }
};

// Delete a user from Stream
export const deleteStreamUser = async (userId) => {
    try {
        await streamClient.deleteUsers({
            user_ids: [userId],
        });

        console.log("Stream user deleted:", userId);
    } catch (error) {
        console.error("Error deleting Stream user:", error);
        throw error;
    }
};

// Generate a Stream token
export const generateStreamToken = (userId) => {
    return streamClient.generateUserToken({
        user_id: userId,
    });
};