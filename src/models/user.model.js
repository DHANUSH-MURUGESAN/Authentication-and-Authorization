const mongoose = require('mongoose')
const userSchema = new mongoose.Schema({
    name:{
        type:String,
        required:true
    },
    email:{
        type:String,
        required:true,
        match: [/^\S+@\S+\.\S+$/, "Please enter valid email"]
    },
    mobile_no:{
        type:Number,
        required:true,
        unique:true
    },
    address:{
        house_no:{
            type:String
        },
        street:{
            type:String
        },
        locality:{
            type:String
        },
        city:{
            type:String
        },
        pincode:{
            type:Number
        },
        state:{
            type:String
        }
    },
    password:{
        type:String,
        min:6,
        max:8
    },
    otp: { 
        type: String 
    },
    otpExpiry: { 
        type: Date 
    }

},
{
    collection: "user"
}
);

const userModel = mongoose.model("user", userSchema);

module.exports = userModel