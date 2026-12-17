import { chatClient } from "../lib/stream.js"
export async function getStreamToken(req, res){
    try{
        //use clerk id for stream(not mongoDb if ) => it shoukd matc the id we have in the dtream dashboard
        const token = chatClient.createToken(req.user.clerkId)
        res.status(200).json({
            token,
            userId: req.user.clerkId,
            userName: req.user.name,
            userImage: req.user.image
        })
    }
    catch (error) {
        console.log("Error in getStreamToken controller:",error.message);
        res.status(500).json({message: "Internal Server Error"});

    }
}