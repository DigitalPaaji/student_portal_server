import express from "express";
import { getMyBatch } from "../../controller/teachers/BatchControler";
import { verifyTeacher } from "../../helper/verifyTeacher";
const routes = express.Router()


routes.get("/get_one/:id",verifyTeacher,getMyBatch)


export default routes