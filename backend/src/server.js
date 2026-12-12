import express from "express";
import dotenv from "dotenv";
import { ENV } from "./lib/env.js";
dotenv.config();
const app = express();
console.log(ENV.PORT);
connsole.log(ENV.DB_URL);   
app.get("/health", (req, res) => {
    res.status(200).json({ message: "api is up and running" })
})
app.listen(ENV.PORT, () => console.log("server is running on port:", ENV.PORT)); 