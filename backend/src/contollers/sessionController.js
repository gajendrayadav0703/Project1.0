import {  streamClient } from "../lib/stream.js";
import User from "../models/User.js"
import Session from "../models/Session.js";
import SavedProblem from "../models/SavedProblem.js";


export async function createSession(req, res ){    
  try{
    const { problem, difficulty, importedProblemId } = req.body;
    const userId = req.user._id; 
    const clerkId = req.user.clerkId; 
    
    if(!problem || !difficulty){
      return res.status(400).json({ message: "Problem and difficulty are required" });
    }

    let savedProblem = null;

if (importedProblemId) {
  savedProblem = await SavedProblem.findOne({
    _id: importedProblemId,
    user: userId,
  });

  if (!savedProblem) {
    return res.status(404).json({
      message: "Imported problem not found or you do not have access to it",
    });
  }
}

    // generate a unique call ID for stream video
    const callId = `session-${Date.now()}-${Math.random().toString(36).substring(7)}`;

     // create session in database

    const session = await Session.create({
  problem,
  difficulty,
  importedProblem: savedProblem ? savedProblem._id : null,
  callId,
  host: userId,
});

    //create a stream video call 
     await streamClient.video.call("default", callId).getOrCreate({
     data: {
       created_by_id: clerkId,
       custom: {problem, difficulty, sessionId: session._id.toString()}
     }
     
     });

     // chat messaging 
     const channel = streamClient.chat.channel("messaging", callId);

await channel.getOrCreate({
    data: {
        name: `${problem} Session`,
        created_by_id: clerkId,
        members: [
            { user_id: clerkId }
        ],
    },
});
  
     res.status(201).json({session });
     

  } catch (error) {
   console.log("Error creating session:", error.message);
   res.status(500).json({ message: "Internal server error" });
}   
}  

export async function getActiveSessions(_, res ){
    try{
        const sessions = await Session.find({status: "active"})
        .populate("host", "name profileImage email clerkId")
        .sort({ createdAt: -1 })
        .limit(20);

        res.status(200).json({sessions});
    } catch (error) {
        console.error("Error fetching active sessions:", error.message);    
        res.status(500).json({ message: "Internal server error" }); 

    }
}      

export async function getMyRecentSessions(req, res ){
    try{
        const userId = req.user._id;
        // get sessions where the user is either the host or a participant
       const sessions =  await Session.find({
            status: "completed",
            $or: [{ host: userId }, { participant: userId }]
        }).sort({ createdAt: -1 }).limit(20);

        res.status(200).json({sessions});
         
    } catch (error) {
        console.error("Error fetching recent sessions:", error.message);
        res.status(500).json({ message: "Internal server error" });

    }
}    

export async function getSessionById(req, res ){
    try{
       const {id} = req.params;

       const session = await Session.findById(id)
  .populate("host", "name profileImage email clerkId")
  .populate("participant", "name profileImage email clerkId")
  .populate({
    path: "importedProblem",
    populate: {
      path: "problem",
    },
  });

       if(!session){
        return res.status(404).json({message: "Session not found"});
       }

       res.status(200).json({session});

    } catch (error) {
        console.error("Error fetching session by ID:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}      

export async function joinSession(req, res ){
    try{
      const {id} = req.params;
      const userId = req.user._id;
      const clerkId = req.user.clerkId;

      const session = await Session.findById(id);

      if(!session){
        return res.status(404).json({message: "Session not found"});
      }
      
      if(session.status !== "active"){
        return res.status(400).json({message: "cannot join a completed session"});
      }

      if(session.host.toString() === userId.toString()){
        return res.status(400).json({message: "Host cannot join their own session as a participant"});  
      }


      // check if the session is already full - has a participant
      if(session.participant) return res.status(409).json({message: "Session is already full"});


      session.participant = userId;
      await session.save();

     const channel = streamClient.chat.channel(
    "messaging",
    session.callId
);

await channel.update({
    add_members: [
        { user_id: clerkId }
    ],
});

     res.status(200).json({session});   


    } catch (error) {
        console.error("Error joining session:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}  

export const getPlatformStats = async (req, res) => {
  try {
    const [totalUsers, totalSessions, liveSessions] = await Promise.all([
      User.countDocuments(),
      Session.countDocuments(),
      Session.countDocuments({ status: "active" }),
    ]);

    res.status(200).json({
      totalUsers,
      totalSessions,
      liveSessions,
    });
  } catch (error) {
    console.error("Error fetching platform stats:", error);
    res.status(500).json({
      message: "Failed to fetch platform statistics",
    });
  }
};


export async function endSession(req, res ){
    try{
        const {id} = req.params;
        const userId = req.user._id;

        const session = await Session.findById(id);

        if(!session) return res.status(404).json({message: "Session not found"});
        
        // check if the user is the host 
        if(session.host.toString() !== userId.toString() ){
            return res.status(403).json({message: "Only the host can end the session"});
        }

        //check if the session is already ended
        if(session.status === "completed"){
            return res.status(400).json({message: "Session is already completed"});
        }

        

        // delete the stream video call
        const call = streamClient.video.call("default", session.callId);
        await call.delete({hard: true});


        // delete the chat channel
        const channel = streamClient.chat.channel(
    "messaging",
    session.callId
);

await channel.delete();

        session.status = "completed";
        await session.save();
    



        res.status(200).json({ session, message: "Session ended successfully"});

    } catch (error) {
        console.error("Error ending session:", error.message);
        res.status(500).json({ message: "Internal server error" });
    }
}            