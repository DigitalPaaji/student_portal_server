import  type { NextFunction, Request, Response } from "express"
import Batch from "../../models/Batch.model";


export const getMyBatch = async(req:Request,res:Response,next:NextFunction)=>{
    try {
      const batchId = req.params.id; 
        const teacher = req.teacher;
       const batch = await Batch.findOne({_id:batchId,teacher:teacher?._id}).populate({path:"subject",populate:{path:"subjectmodules",select:"level title slug description content order moduleCompleted"}})

        if(!batch){
            return res.status(401).json({success:false,message:"Batch not found"})
        }

       return res.status(200).json({success:true,batch})


      } catch (error) {
       next(error)
    }
}



