import express from "express";
import path from "path";
import cors from "cors";
import { clerkMiddleware } from '@clerk/express';
import { inngest , functions } from "./lib/inngest.js";
import chatRoutes from "./routes/chatRoutes.js";
import sessionRoutes from "./routes/sessionRoutes.js";
import { serve } from "inngest/express";
import dotenv from "dotenv";
import { ENV } from "./lib/env.js";
dotenv.config();
import { connectDB } from "./lib/db.js"
import { fileURLToPath } from "url";
import fs from "fs";

const app = express();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, "../..");
const frontendDist = path.join(projectRoot, "frontend", "dist");

// middleware
app.use(express.json());
//credentials true meaning : server allows a browser to include cookies on request
app.use(cors({origin:ENV.CLIENT_URL, credentials:true}));
app.use(clerkMiddleware()); // this adds auth field request object: req.auth()
 
app.use("/api/inngest", serve({client: inngest, functions}));

// middleware
app.use(express.json());
//credentials true meaning : server allows a browser to include cookies on request
app.use(cors({origin:ENV.CLIENT_URL, credentials:true}));

app.use("/api/inngest", serve({client: inngest, functions}));
app.use("/api/chat", chatRoutes);
app.use("/api/session", sessionRoutes);
app.get("/health", (req, res) => {
    res.status(200).json({ message: "api is up and running" });
});




// Serve frontend in production
if (ENV.NODE_ENV === "production") {
    console.log("Frontend build directory:", frontendDist);

    console.log(
        "Frontend index exists:",
        fs.existsSync(path.join(frontendDist, "index.html"))
    );

    app.use(express.static(frontendDist));

    app.get("/{*any}", (req, res) => {
        res.sendFile(path.join(frontendDist, "index.html"));
    });
}

const startServer = async () => {
    try{
        await connectDB();
        
app.listen(ENV.PORT, () => {
    console.log("Server is running on the port:",ENV.PORT);
    
})
    } catch (error){
        console.error("Error starting the server", error)
    }
};

startServer();