import express from 'express'
import { userRegisterController } from '../controllers/auth.controllers.js'
import { loginController } from '../controllers/auth.controllers.js'
import { userLogoutController } from '../controllers/auth.controllers.js'

const router = express.Router()


router.post("/register" ,userRegisterController)    //post  api/auth/register
router.post('/login',loginController)

router.post("/logout",userLogoutController)

export {router}