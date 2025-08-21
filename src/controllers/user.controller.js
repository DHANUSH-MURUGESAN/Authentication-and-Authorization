// const userModel = require("../models/user.model");

// const userCreateController = async(req, res) =>{
//     try{
//         const userData = req.body;
//         const storeData = new userModel(userData);
//         await storeData.save();
//         res.status(201).send("User Data created successfully");
//     }
//     catch(error){
//         res.status(500).send("Error when creating user")
//     }
// };


// module.exports = {userCreateController, menuCreateController, showMenuController, updateMenuController, deleteMenuController}

const { generateToken } = require("../middleware/auth");
const userModel = require("../models/user.model");
const menuModel = require("../models/menu.model");
const bcrypt = require('bcrypt');
const generateOtp = require("../utils/otpGenerate");
const mail = require("../utils/mailService");

const menuCreateController = async(req, res) =>{
    try{
        const menuData = req.body;
        // const id = req.params.id; //params
        // const storeMenu = await menuModel.findById(id); 

        console.log(menuData)
        const storeMenu = new menuModel(menuData);
        await storeMenu.save();
        res.status(201).send("Menu Data created successfully");
    }
    catch(error){
        res.status(500).send("Error when creating menu")
    }
};

const showMenuController = async(req, res) =>{
    try{
        const showMenu = await menuModel.find();
        
        res.status(200).send({data:showMenu});
    }
    catch(error){
        res.status(500).send("Error when fetching menu")
    }
};

const updateMenuController = async(req, res) =>{
    try{
        const {recipe, price} = req.body;
        const updateMenu = await menuModel.findOneAndUpdate({recipe: recipe}, {price: price}, {new: true});
        res.status(200).send({data:updateMenu});
    }
    catch(error){
        res.status(500).send("Error when updating menu")
    }
};

const deleteMenuController = async(req, res) =>{
    try{
        const {recipe, price} = req.body;
        const deleteMenu = await menuModel.findOneAndDelete({recipe: recipe}, {price: price});
        res.status(200).send("Menu deleted", deleteMenu);
    }
    catch(error){
        res.status(500).send("Error when deleting menu")
    }
};

const userCreateController = async(req, res) =>{
try {
    const user = req.body;

    // console.log("user before:", user);


    const hashedPassword = await bcrypt.hash(user.password, 10)
    //10 - Saltrounds

    user.password = hashedPassword
    //  console.log("user after:", user);

    const userData = await new userModel(user)
    userData.save();

    res.status(201).send({message:"User Data created successfully", data:userData}); 
} catch (error) {
    res.status(500).send("Error when creating user", error)
}
};


const userLoginController = async(req, res) =>{
try {

    const {mobile_no, password} = req.body;

    const existUser = await userModel.findOne({mobile_no:mobile_no});

    if(!existUser){
        const error = new Error("You are not registered");
        error.statusCode = 404;
        throw error;
    }

    const comparePassword = await bcrypt.compare(password, existUser.password );

    if(!comparePassword){
        const error = new Error("Incorrect credentials");
        error.statusCode = 401;
        throw error;
    }

    const token = await generateToken(existUser._id);

    return res.status(200).send({message:"User login successfully", data:{token: token}}); 
} catch (error) {
    return res.status(error.statusCode || 500).send({message: error.message ||"Error when user login"})
}
};

const userLoginWithOtpController = async(req, res) =>{
try {
    
    const {email} = req.body;

    const existUser = await userModel.findOne({email:email});

    if(!existUser){
        const error = new Error("You are not registered");
        error.statusCode = 404;
        throw error;
    }

    const otp = await generateOtp();

    existUser.otp = otp;
    existUser.otpExpiry = new Date(Date.now()+5*60*1000 )

    await existUser.save();

    const sendOtp = await mail(email, otp);

    return res.status(200).send({message:"User login successfully"}); 
} catch (error) {
    return res.status(error.statusCode || 500).send({message: error.message ||"Error when creating user"})
}
};


const userVerifyOtpController = async(req, res) => {
    try {
        const {email, otp} = req.body;

        console.log("b", req.body)

        const existUser = await userModel.findOne({email:email});
        if(!existUser){
        const error = new Error("You are not registered");
        error.statusCode = 404;
        throw error;
        }

        if(existUser.otp !== otp){
        const error = new Error("Incorrect otp");
        error.statusCode = 400;
        throw error;
        }

        if(Date.now() > existUser.otpExpiry){
            return res.status(400).send({message:"otp expired"})
            // const error = new Error("otp expired");
            // error.statusCode = 400;
            // throw error;
        }

        const token = await generateToken(existUser._id);

        return res.status(200).send({message:"Otp verified successfully", data:{token:token} })

    } catch (error) {
        return res.status(500).send("Error when verify otp", error)
    }
}

//Forgot password
const Forgotpassword=async(req,res)=>{
    try {
        const { email } = req.body;
        if(!email){
            return res.status(400).send({ message: 'Email required' });
        }
        const user = await UserModel.findOne({ email:email });
        //console.log("user", user)
        if(!user){
            return res.status(400).json({ message: 'If that email exists we sent an OTP' });
        }
        const otp = generateotp();
        const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
        user.otp = otp;
        user.otpExpiry = expiresAt;
        await user.save();
        try {
            await mail(email, otp);
        } 
        catch (mailError) {
            console.error('Error sending OTP email:', mailError);
        }
        return res.status(200).json({message: 'Otp sent to your email' });
    } 
    catch (error) {
        console.error(error);
        res.status(500).json({message: 'Server error' });
    }
}

//Reset password
const Resetpassword=async (req, res) => {
    try {
        const { email, otp, newPassword } = req.body;
        const user = await UserModel.findOne({ email :email});
        console.log("user", user, req.body)
        if (!user || !user.otp || !user.otpExpiry){
            return res.status(400).json({ message: 'Invalid or expired OTP' });
        }
        // if (user.otpExpiry < new Date()){
        //   return res.status(400).json({ message: 'Invalid or expired OTP' });
        // } 

        // OTP valid - update password and clear otp
        const hashedpassword = await bcrypt.hash(newPassword,10);
        console.log("hash", hashedpassword)
        user.password = hashedpassword;
        user.otp = null;
        user.otpExpiry = null;
        console.log("user", user)
        await user.save();
        return res.send({ message: 'Password reset successful' });
    } 
    catch (error) {
        console.error(error);
        res.status(500).send({ message: 'Server error'});
    }
}

const userShowController = async(req, res) => {
    try{
        const userId = req.user.id;
        const showUser = await userModel.findById(userId).select({password: 0});
        return res.status(200).send({message: "User profile created successfully", data: showUser});
    }
    catch(error){
        return res.status(error.statusCode || 500).send({message: error.message || "Error while showing user profile"})
    }
};

module.exports = {
        userCreateController,
        userLoginController,
        userLoginWithOtpController,
        userVerifyOtpController,
        userShowController,
        menuCreateController, 
        showMenuController,
        updateMenuController, 
        deleteMenuController
}