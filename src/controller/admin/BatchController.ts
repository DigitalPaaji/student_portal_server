import { Request, Response } from "express";
import Batch from "../../models/Batch.model";
import Teacher from "../../models/teachermodel";


export const BatchCreate = async(req:Request,res:Response)=>{
try {
    const {subject,startingData,weeks,endData,timingweek,timingDay,teacher,mode,capacity,status,level}= req.body;
    if(!subject || !startingData || !weeks || !endData || !teacher || !capacity || !level){return res.status(401).json({success:false,message:"Enter Required felds"})}
    const getteacher = await Teacher.findById(teacher)
    if(!getteacher){
return res.status(401).json({success:false,message:"teacher not found"})
    }
          
    const batch = await Batch.create({subject,startingData,weeks,endData,timingweek,timingDay,teacher,mode,capacity,status,level})
    getteacher.batch.push(batch._id)
     await getteacher.save()

    return res.status(201).json({success:true,batch,message:"Batch Create"})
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


export const getAllBatchforSelect =async(req:Request,res:Response)=>{
    try {
        const batch = await Batch.find().select("capacity level  status timingDay subject teacher").populate([{path:"subject",select:"title"},{path:"teacher",select:"fullname"}])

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
       
    
    const oldTeacher = await Teacher.findById(batch.teacher);

 if (oldTeacher) {
        oldTeacher.batch = oldTeacher.batch.filter(
            (itm) => String(itm) !== String(batch._id)
        );

        await oldTeacher.save();
    }

     
    
    
    return res.status(200).json({success:true,message:"Batch Deleted"})

} catch (error) {
    return res.status(500).json({success:false,message:error})
}
}

export const updateBatch = async(req:Request,res:Response)=>{
    try {
        const batchId = req.params.id;
         const {subject,startingData,weeks,endData,timingweek,timingDay,teacher,mode,capacity,status,level}= req.body;
    if(!subject || !startingData || !weeks || !endData || !teacher || !capacity || !level){return res.status(401).json({success:false,message:"Enter Required felds"})}
         
    const batch = await Batch.findById(batchId);

    if(!batch){
        return res.status(401).json({success:false,message:"Batch not found"})
    }
   if (String(teacher) !== String(batch.teacher)) {
    // Find old teacher
    const oldTeacher = await Teacher.findById(batch.teacher);

    if (oldTeacher) {
        oldTeacher.batch = oldTeacher.batch.filter(
            (itm) => String(itm) !== String(batch._id)
        );

        await oldTeacher.save();
    }
    


    const newTeacher = await Teacher.findById(teacher);

    if (newTeacher) {
        newTeacher.batch.push(batch._id);
        await newTeacher.save();
    }

    // Update batch teacher
    batch.teacher = teacher;
    }
batch.subject= subject
batch.startingData= startingData
batch.weeks= weeks
batch.endData= endData
batch.timingweek= timingweek
batch.timingDay= timingDay
batch.mode= mode
batch.capacity= capacity
batch.status= status
batch.level= Number(level)

  await batch.save()



  return res.status(200).json({success:true,message:"Batch Update"})

    } catch (error) {
        return res.status(500).json({success:false,message:error})
    }
}

