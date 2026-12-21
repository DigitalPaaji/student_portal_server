import { Request, Response } from "express";
import Batch from "../../models/Batch.model";


export const BatchCreate = async(req:Request,res:Response)=>{
try {
    const {subject,startingData,weeks,endData,timingweek,timingDay,teacher,mode,capacity,status}= req.body;
    if(!subject || !startingData || !weeks || !endData || !teacher || !capacity){return res.status(401).json({success:false,message:"Enter Required felds"})}
          
     const batch = await Batch.create({subject,startingData,weeks,endData,timingweek,timingDay,teacher,mode,capacity,status})
    
    return res.status(201).json({success:false,batch,message:"Batch Create"})
} catch (error) {
    return res.status(500).json({success:false,message:error})
}
}

export const getAllBatch =async(req:Request,res:Response)=>{
    try {
        const batch = await Batch.find()

         return res.status(200).json({success:true,batch})

    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}

export const deleteBatch = async(req:Request,res:Response)=>{
try {
        const batchId = req.params.id;
        const batch = await Batch.findByIdAndDelete(batchId);
      if(!batch){
        return res.status(401).json({success:false,message:"Batch not found"})
    }
    
    return res.status(200).json({success:true,message:"Batch Deleted"})

} catch (error) {
    return res.status(500).json({success:false,message:error})
}
}

export const updateBatch = async(req:Request,res:Response)=>{
    try {
        const batchId = req.params.id;
         const {subject,startingData,weeks,endData,timingweek,timingDay,teacher,mode,capacity,status}= req.body;
    if(!subject || !startingData || !weeks || !endData || !teacher || !capacity){return res.status(401).json({success:false,message:"Enter Required felds"})}
         
    const batch = await Batch.findById(batchId);

    if(!batch){
        return res.status(401).json({success:false,message:"Batch not found"})
    }

batch.subject= subject
batch.startingData= startingData
batch.weeks= weeks
batch.endData= endData
batch.timingweek= timingweek
batch.timingDay= timingDay
batch.teacher= teacher
batch.mode= mode
batch.capacity= capacity
batch.status= status

  await batch.save()



  return res.status(200).json({success:true,message:"Batch Update"})

    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}

