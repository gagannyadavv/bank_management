import express from "express";
import { router } from "./routes/auth.routes.js";
import CookieParser from "cookie-parser";
import { accountRouter } from "./routes/account.routes.js";
import { transactionRouter } from "./routes/transaction.routes.js";
const app = express();

app.use(express.json())
app.use(CookieParser())


app.use('/api/auth',router)

app.use('/api/accounts',accountRouter)

app.use('/api/transaction',transactionRouter)

app





export {app}