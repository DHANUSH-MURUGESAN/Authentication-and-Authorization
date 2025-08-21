const express = require('express')
const {verifyToken} = require('../middleware/auth')
const userController = require('../controllers/user.controller')
const router = express.Router()

router.post("/signup", userController.userCreateController)
router.post("/login", userController.userLoginController)
router.post("/otplogin", userController.userLoginWithOtpController)
router.post("/verifyotp", userController.userVerifyOtpController)
router.get("/profile", verifyToken, userController.userShowController)
router.post("/createmenu", userController.menuCreateController)
router.get("/showmenu", userController.showMenuController)
router.put("/updatemenu", userController.updateMenuController)
router.delete("/deletemenu", userController.deleteMenuController)

module.exports = router