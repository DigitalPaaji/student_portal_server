import express from "express";
import { BatchCreate, deleteBatch, getAllBatch, updateBatch } from "../../controller/admin/BatchController";
import { verifyAdmin } from "../../helper/verifyAdmin";


const route = express.Router()

route.post("/create",verifyAdmin,BatchCreate)
route.get("/get",verifyAdmin,getAllBatch)
route.delete("/delete/:id",verifyAdmin,deleteBatch)
route.put("/update/:id",verifyAdmin,updateBatch)



export default route
