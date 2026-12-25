import express from "express";
import { verifyAdmin } from "../../helper/verifyAdmin";
import { connectWhatsAppController, disconnectWhatsAppController, getStatusQr } from "../../controller/admin/WhatsappController";
const routes = express.Router();

routes.post("/connect",verifyAdmin,connectWhatsAppController)
routes.post("/disconnect",verifyAdmin,disconnectWhatsAppController)
routes.get("/status",verifyAdmin,getStatusQr);

export default routes
 