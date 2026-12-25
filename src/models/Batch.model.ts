import mongoose, { Schema } from "mongoose";
import { learningDB } from "../helper/database";


const BatchSchema = new Schema({

    subject:{
           type:mongoose.Types.ObjectId,
           ref:"Subject",
           required:true,
    },
     startingData:{
       type:Date,
        required:true,
    },
     weeks:{
        type:Number,
        required:true,
    },
     endData:{
       type:Date,
        required:true,},
        
     timingweek:{start:{type:String},end:{type:String}},
     timingDay:{start:{type:String},end:{type:String}},
     teacher:{
        type:mongoose.Types.ObjectId,
        ref:"Teacher"
    },
     mode:{
        type:String,
        enum:["Offline","Online"],
        default:"Offline"
    },
     capacity:{
        type:Number,
        required:true,
    },
   level:{
    type:Number,
    default:1
   },
    status:{
    type:String,
    enum:["Running","Upcoming"],
    default:"Running"}

},{timestamps:true});



const Batch = learningDB.models.Batch || learningDB.model("Batch",BatchSchema);


export default Batch;