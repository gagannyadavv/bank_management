import express from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createAccount } from "../controllers/account.controller.js";
import { getBalanceController } from "../controllers/account.controller.js";
import { getUserAccountsController } from "../controllers/account.controller.js";
const accountRouter = express.Router()

accountRouter.post('/',authMiddleware,createAccount)

accountRouter.get('/',authMiddleware,getUserAccountsController)



accountRouter.get('/balance/:accountId',authMiddleware,getBalanceController)

export {accountRouter}