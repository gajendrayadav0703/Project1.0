
import { generateStreamToken } from "../lib/stream.js";

export async function getStreamToken(req, res) {
    try {
        const clerkId = req.user.clerkId;

        const token = generateStreamToken(clerkId);

        res.status(200).json({
            token,
            userId: clerkId,
            userName: req.user.name,
            userImage: req.user.profileImage
        });

    } catch (error) {
        console.error("Error in getStreamToken controller:", error);

        res.status(500).json({
            message: "Internal Server Error"
        });
    }
}
