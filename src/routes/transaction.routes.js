import express, { Router } from "express";
import { authMiddleware } from "../middlewares/auth.middleware.js";
import { createTransaction } from "../controllers/transaction.controller.js";
import { authSystemUserMiddleware } from "../middlewares/auth.middleware.js";
import { createInitialTransaction } from "../controllers/transaction.controller.js";
// import { makeSystemUser } from "../controllers/transaction.controller.js";


const transactionRouter = Router()

transactionRouter.post('/',authMiddleware,createTransaction)
transactionRouter.post('/system/initial-funds',authSystemUserMiddleware,createInitialTransaction)


export {transactionRouter}
