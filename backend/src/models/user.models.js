import mongoose, { Schema } from "mongoose"
import bcrypt from "bcrypt"
import crypto from "crypto"
import jwt from "jsonwebtoken"
import { ACCESS_TOKEN_SECRET ,ACCESS_TOKEN_EXPIRY,REFRESH_TOKEN_EXPIRY,REFRESH_TOKEN_SECRET} from "../constants.js"
const UserSchema=new Schema({
name:{
    type:String,
    required:true
},
email:{
    type:String,
    required:true,
    trim:true,
    unique:true
},
googleId:{
    type:String,
    required:false,
    default:null

},
// not required for Google OAuth users — they have no password
password:{
    type:String,
    required:false,
},
avatar:{
    type:{
        url:String,
    },
    default:{ url:`` }
},
// filled in later via profile-completion step for OAuth users
enrollmentNo:{
    type:Number,
    required:false,
    unique:true,
    sparse:true,
},
branch:{
    type:String,
    enum:["AI-ML","IIOT","AI-DS","AR"],
    required:false
},
semester:{
    type:Number,
    enum:[1,2,3,4,5,6,7,8],
    required:false
},
batch:{
    type:String,
    trim:true,
    required:false
},
refreshToken:{
    type:String,
    default:null
},
isEmailVerified:{
    type:Boolean,
    default:false
},
emailVerificationtoken:{
    type:String
},
emailVerificationexpiry:{
    type:Date
},
forgotPasswordtoken:{
    type:String
},
forgotPasswordexpiry:{
    type:Date
}
},{
    timestamps:true
})

UserSchema.pre('save',async function(){
    if(!this.isModified("password")) return;
    if(!this.password) return;  // skip hashing if no password (OAuth user)
    this.password=await bcrypt.hash(this.password,10)
})

UserSchema.methods.isPasswordCorrect=async function (password){
    return await bcrypt.compare(password,this.password)
}

//cannot use arrow function here because in that, this will be undefined
UserSchema.methods.createAccesstoken=function (){
    return jwt.sign({
        _id:this._id,
        email:this.email,
        name:this.name
    },
    ACCESS_TOKEN_SECRET,
    {expiresIn:ACCESS_TOKEN_EXPIRY}
    )
}

UserSchema.methods.createRefreshtoken=function(){
    return jwt.sign({
        _id:this._id,
    },
    REFRESH_TOKEN_SECRET,
    {expiresIn:REFRESH_TOKEN_EXPIRY}
    )
}

UserSchema.methods.generatetemporarytokens=function(){
    const unhashedtoken=crypto.randomBytes(20).toString('hex')
    const hashedtoken=crypto.createHash("sha256").update(unhashedtoken).digest('hex')
    const tokenexpiry=Date.now()+20*60*1000
    return {unhashedtoken,hashedtoken,tokenexpiry}
}

const User=mongoose.model("User",UserSchema)
export {User};
