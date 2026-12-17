
import { Inngest } from "inngest";
import { connectDB } from "./db.js";
import User from "../models/User.js";
import { upsertStreamUser, deleteStreamUser } from "./stream.js";

export const inngest = new Inngest({
    id: "gajendra-project-1"
});

// Sync Clerk user to MongoDB and Stream Chat
const syncUser = inngest.createFunction(
    {
        id: "sync-user",
        triggers: [{ event: "clerk/user.created" }]
    },
    async ({ event }) => {
        await connectDB();

        const {
            id,
            email_addresses,
            first_name,
            last_name,
            image_url
        } = event.data;

        const name = `${first_name || ""} ${last_name || ""}`.trim();

        // Save or update user in MongoDB
        const newUser = await User.findOneAndUpdate(
            { clerkId: id },
            {
                clerkId: id,
                email: email_addresses[0]?.email_address,
                name,
                profileImage: image_url
            },
            { new: true, upsert: true }
        );

        // Create or update user in Stream Chat
        await upsertStreamUser({
            id: id,
            name: name,
            image: image_url
        });
         // challenge: send a welcome email later
        console.log("User synced to MongoDB and Stream:", id);
    }
);

// Delete user from MongoDB and Stream Chat
const deleteUserFromDB = inngest.createFunction(
    {
        id: "delete-user-from-db",
        triggers: [{ event: "clerk/user.deleted" }]
    },
    async ({ event }) => {
        await connectDB();

        const { id } = event.data;

        await User.deleteOne({ clerkId: id });

        await deleteStreamUser(id);

        console.log("User deleted from MongoDB and Stream:", id);
    }
);

export const functions = [syncUser, deleteUserFromDB];
