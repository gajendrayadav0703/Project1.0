import mongoose from "mongoose"

const sessionSchema = new mongoose.Schema({
    problem: {
        type: String,
        required: true,
    },

    importedProblem: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "SavedProblem",
    default: null,
},

    difficulty:{
        type:String,
        enum: ["easy","medium","hard","unknown"],
        required: true,
    },
    host: {
        type: mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
    },
    participant:{
        type: mongoose.Schema.Types.ObjectId,
        ref:"User",
        default:null,
    },
    status: {
        type:String,
        enum: ["active", "completed"],
        default: "active",
    },
    // stream video call id
    callId: {
        type: String,
        default:"",
    },
}, {timestamps: true}
);

const Session = mongoose.model("Session", sessionSchema)

export default Session