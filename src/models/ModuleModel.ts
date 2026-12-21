import mongoose, { Schema, Document, Model } from "mongoose";
import { learningDB } from "../helper/database";

interface IAnswerSubmit {
  user: mongoose.Types.ObjectId;
  totalmarkes: number;
  awneswes: string[];
  pass:Boolean;
}

export interface IModule extends Document {
  subjectId: mongoose.Types.ObjectId;
  title: string;
  slug: string;
  description?: string;
  mode?: string;
  content?: string;
  order: number;
  level :number;
  createBy: mongoose.Types.ObjectId;
  assignteacher: mongoose.Types.ObjectId;
  assignStudent: mongoose.Types.ObjectId[];
  duration:string;
  createByModel: "superadmin" | "Teacher";
  answerSubmite: IAnswerSubmit[];
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  isActive: boolean;
  moduleCompleted: boolean;
  moduleCompletedDate: Date;

  createdAt: Date;
  updatedAt: Date;

}

const AnswerSubmitSchema = new Schema<IAnswerSubmit>(
  {
    user: {
      type: Schema.Types.ObjectId,
      ref: "Student",
      required: true,
    },

    totalmarkes: {
      type: Number,
      default: 0,
    },

    awneswes: {
      type: [String],
      default: [],
    },
    pass:{
      type:Boolean,
      default:false
    }
  },
);

const ModuleSchema = new Schema<IModule>(
  {

    subjectId: {
      type: Schema.Types.ObjectId,
      ref: "Subject",
      required: true,
      index: true,
    },
    level:{
    type:Number,
    default:1
     },
     
    title: {
      type: String,
      required: true,
      trim: true, 
    },
    duration:{
      type:String
    },
  
     mode:{
    type:String,
    enum:["Hybrid","Online","Offline"],
    default:"Hybrid"
      },

    slug: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      default: "",
    },

    content: {
      type: String,
      default: "",
    },

    order: {
      type: Number,
      default: 0,
    },

    createBy: {
      type: Schema.Types.ObjectId,
      required: true,
       refPath: "createByModel",
    },



    createByModel: {
      type: String,
      required: true,
      enum: ["superadmin", "Teacher"],
    },

    answerSubmite: {
      type: [AnswerSubmitSchema],
      default: [],
    },

    status: {
      type: String,
      enum: ["DRAFT", "PUBLISHED", "ARCHIVED"],
      default: "DRAFT",
    },
    
    assignteacher:{
  type:mongoose.Schema.Types.ObjectId,
  ref:"Teacher",
  default:null
 },

  assignStudent:[{
   type:mongoose.Schema.Types.ObjectId,
   ref:"Student"
    }],


    isActive: {
      type: Boolean,
      default: true,
    },
   moduleCompleted:{
  type:Boolean,
  default:false,},

moduleCompletedDate:{
  type:Date,
}


  },
  {
    timestamps: true,
  }
);

ModuleSchema.index(
  { subjectId: 1, slug: 1 },
  { unique: true }
);

export const ModuleModel: Model<IModule> =
  learningDB.models.Module ||
  learningDB.model<IModule>("Module", ModuleSchema);