import { asyncHandler,ApiError,ApiResponse } from "../utils/index.js";
import crypto from "crypto"
import { User } from "../models/user.models.js";
import { CLIENT_SECRET,CLIENT_ID,GOOGLE_REDIRECT_URI, CLIENT_URL, BASE_URL } from "../constants.js";
import { uploadOnCloudinary, deleteFromCloudinary } from "../utils/cloudinary.js";
import { sendemail, userVerificationMail, forgotPasswordMail } from "../utils/mail.js";
const generateTokensAndSave = async (user) => {
    const accessToken  = user.createAccesstoken();
    const refreshToken = user.createRefreshtoken();

    user.refreshToken = refreshToken;
    await user.save({ validateBeforeSave: false });

    return { accessToken, refreshToken };
};
// ───────────────────────────────────────────────────────────────────────────
const googleLogin=(req,res)=>{
    const state=crypto.randomBytes(16).toString('hex');
    res.cookie("oauth_state",state,{
        httpOnly:true,
        maxAge:10*60*1000,
        sameSite:"lax",
       
    })
const params=new URLSearchParams({
    client_id:CLIENT_ID,
    redirect_uri:GOOGLE_REDIRECT_URI,
    response_type:"code",
    scope:"openid email profile",
    state,
})

res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params}`)

}

const googleCallback=asyncHandler(async(req,res)=>{
    const {code,state,error}=req.query
  
    
    if(error){
       return res.status(400).send(`error is ${error}`);
    }
    const savedstate=req.cookies.oauth_state;
    if(!state || !savedstate || state!==savedstate){
        return res.status(400).send("Invalid state");
    }
    res.clearCookie("oauth_state");
      const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: new URLSearchParams({
            code,
            client_id: CLIENT_ID,
            client_secret: CLIENT_SECRET,
            redirect_uri: GOOGLE_REDIRECT_URI,
            grant_type: "authorization_code",
        }),
    });
    const tokens=await tokenRes.json();
    if(!tokenRes.ok){
        throw new ApiError(400,"Google token exchanged failed");

    }
   const userinfo=await fetch("https://www.googleapis.com/oauth2/v3/userinfo",{
    headers:{Authorization:`Bearer ${tokens.access_token}`}

   })
const profile=await userinfo.json();
if(!userinfo.ok){
    console.log("The error is",profile);
    throw new ApiError(400,"Could not fetched google profile")

}
if (!profile.email_verified) {
    throw new ApiError(403, "Google email is not verified");
}

const email=profile.email.toLowerCase()
let user=await User.findOne({googleId:profile.sub})
let isNewUser = false;

if(!user){
    user=await User.findOne({email})
    if(user){
        user.googleId=profile.sub;
        user.isEmailVerified=true;
        if(!user.avatar?.url && profile.picture){
    user.avatar={url:profile.picture};
        }
          await user.save({validateBeforeSave:false})
    }
    else{
       
        user = await User.create({
            googleId:profile.sub,
            name:profile.name,
            email,
            avatar:{
                url:profile.picture|| ""
            },
            isEmailVerified:true
        });
        isNewUser = true;
    }
  
}
const needsProfile = !user.enrollmentNo || !user.branch || !user.semester || !user.batch;

const { accessToken, refreshToken } = await generateTokensAndSave(user);

const cookieOptions = {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
};
const redirectPath=needsProfile?"/complete-profile":"/dashboard"
return res
    .cookie("accessToken",  accessToken,  { ...cookieOptions, maxAge: 24 * 60 * 60 * 1000 })        
    .cookie("refreshToken", refreshToken, { ...cookieOptions, maxAge: 7  * 24 * 60 * 60 * 1000 })   
    .redirect(`${CLIENT_URL}${redirectPath}`)

     })

    const CompleteProfile= asyncHandler(async(req,res)=>{
const {enrollmentNo, semester}=req.body;
const branch = req.body.branch || req.body.Branch;
const batch = req.body.batch || req.body.Batch;

    const normalizedBranch = (branch || "").trim();
    const normalizedBatch = String(batch || "").trim();
    const numericSemester = Number(semester);
    if (
        !/^\d+$/.test(String(enrollmentNo || "")) ||
        !["AI-ML", "IIOT", "AI-DS", "AR"].includes(normalizedBranch) ||
        !Number.isInteger(numericSemester) ||
        numericSemester < 1 ||
        numericSemester > 8 ||
        !/^\d{4}(-\d{4})?$/.test(normalizedBatch)
    ) {
        throw new ApiError(400, "Enter a valid enrollment number, branch, semester, and batch");
}

const alreadyTaken=await User.findOne({
    enrollmentNo:enrollmentNo,
    _id:{$ne:req.user._id}
});
if(alreadyTaken){
    throw new ApiError(409,"Already exist");
}
const user = await User.findByIdAndUpdate(
        req.user._id,
        { $set: { enrollmentNo: enrollmentNo,
             branch: normalizedBranch,
             semester: numericSemester,
             batch: normalizedBatch } },
        { new: true, runValidators: true }
    ).select("-password -refreshToken");
 return res
        .status(200)
        .json(new ApiResponse(200, user, "Profile completed successfully"));

    })

const register = asyncHandler(async (req, res) => {
    const { name, email, password, enrollmentNo, branch, semester, batch } = req.body;
    const avatarFile = req.file;

    let uploadedAvatar = null;

    try {
        
        const existingUser = await User.findOne({
            $or: [{ email: email.toLowerCase() }, { enrollmentNo }],
        });

        if (existingUser) {
            throw new ApiError(409, "User already exists with this email or enrollment number");
        }

    
        if (avatarFile) {
            uploadedAvatar = await uploadOnCloudinary(avatarFile.buffer, "atlas/avatars");
        }

        
        const user = await User.create({
            name,
            email: email.toLowerCase(),
            password,
            enrollmentNo,
            branch,
            semester,
            batch,
            avatar: uploadedAvatar ? { url: uploadedAvatar.secure_url } : { url: "" },
        });

    
        const { unhashedtoken, hashedtoken, tokenexpiry } = user.generatetemporarytokens();

      
        user.emailVerificationtoken  = hashedtoken;
        user.emailVerificationexpiry = tokenexpiry;
        await user.save({ validateBeforeSave: false });

    
        if (!BASE_URL) {
            throw new ApiError(500, "BASE_URL is not configured for email verification links");
        }
        const verificationUrl = `${BASE_URL.replace(/\/+$/, "")}/api/v1/auth/verify-email/${unhashedtoken}`;

       
        const mailgencontent = userVerificationMail(name, verificationUrl);
        const options = {
            email: user.email,
            subject: "Verify your ATLAS account",
            mailgencontent,
        };

        await sendemail(options);

        return res.status(201).json(
            new ApiResponse(
                201,
                { userId: user._id, email: user.email },
                "Registration successful! Please check your email to verify your account."
            )
        );
    } catch (err) {
        
        if (uploadedAvatar?.public_id) {
            await deleteFromCloudinary(uploadedAvatar.public_id);
        }

       
        if (err.statusCode !== 409) {
            await User.findOneAndDelete({ email: email.toLowerCase() });
        }

        throw new ApiError(
            err.statusCode || 500,
            err.message || "Registration not successful",
            err.errors || []
        );
    }
});

const Login=asyncHandler(async(req,res)=>{
    const {enrollmentNo,email,password}=req.body
    const lookup = [];
    if (email) lookup.push({ email: email.toLowerCase() });
    if (enrollmentNo) lookup.push({ enrollmentNo });
    const user = await User.findOne(lookup.length > 1 ? { $or: lookup } : lookup[0]);
    if(!user){
        throw new ApiError(400,"User does not exist");
    }
    const matched= await user.isPasswordCorrect(password);
    if(!matched){
        throw new ApiError(400,"Password is wrong");
    }
if(!user.isEmailVerified){
    throw new ApiError(401,"Please verify your email");
}

const {accessToken,refreshToken}=await generateTokensAndSave(user);

const cookieOptions={
    httpOnly:true,
    secure:process.env.NODE_ENV==="production",
    sameSite:"strict",
}

return res
    .status(200)
    .cookie("accessToken",accessToken,{...cookieOptions,maxAge:24*60*60*1000})
    .cookie("refreshToken",refreshToken,{...cookieOptions,maxAge:7*24*60*60*1000})
    .json(new ApiResponse(200,{
        user:{_id:user._id,name:user.name,email:user.email,avatar:user.avatar},
        accessToken,
        refreshToken
    },"Login successful"));

})

const getCurrentUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id).select(
        "name email avatar enrollmentNo branch semester batch isEmailVerified"
    );
    return res
        .status(200)
        .json(new ApiResponse(200, user, "Current user fetched successfully"));
});



const Logout=asyncHandler(async(req,res)=>{
const id=req.user._id;
await User.findByIdAndUpdate(id,{
    $unset:{
        refreshToken:""
    },
},
 {new:true}
)

const options={
    httpOnly:true,
    secure:true
}
res.clearCookie("accessToken",options)
.clearCookie("refreshToken",options)
.status(200)
.json(new ApiResponse(200,[],"Successfully Logout"));
})

const changePassword=asyncHandler(async(req,res)=>{
    const {oldPassword,newPassword}=req.body

    if(!oldPassword || !newPassword){
        throw new ApiError(400,"Old password and new password are required");
    }

    const user=await User.findById(req.user._id)

    const isOldPasswordCorrect=await user.isPasswordCorrect(oldPassword)

    if(!isOldPasswordCorrect){
        throw new ApiError(400,"Old password is incorrect");
    }

    user.password=newPassword
    await user.save({validateBeforeSave:false})

    return res
        .status(200)
        .json(new ApiResponse(200,{},"Password changed successfully"))
})


const VerifyEmail=asyncHandler(async(req,res)=>{
    const {VerificationToken}=req.params

    if(!VerificationToken){
        throw new ApiError(400,"Verification token is required");
    }

    // Hash the incoming raw token to compare against the hashed one stored in DB
    const hashedToken=crypto.createHash("sha256").update(VerificationToken).digest("hex")

    // Find user whose token matches AND has not expired
    const user=await User.findOne({
        emailVerificationtoken:hashedToken,
        emailVerificationexpiry:{$gt:Date.now()}
    })

    if(!user){
        throw new ApiError(400,"Verification token is invalid or has expired");
    }

    // Mark verified and clear the token fields from DB
    user.isEmailVerified=true
    user.emailVerificationtoken=undefined
    user.emailVerificationexpiry=undefined
    await user.save({validateBeforeSave:false})

    return res
        .status(200)
        .json(new ApiResponse(200,{},"Email verified successfully"))
})

const forgotPasswordRequest=asyncHandler(async(req,res)=>{
    const {email}=req.body;
    const user=await User.findOne({email});
    if(!user){
        throw new ApiError(400,"User does not exist");
    }
const {hashedtoken,unhashedtoken,tokenexpiry}=user.generatetemporarytokens()
user.forgotPasswordtoken=hashedtoken ;
user.forgotPasswordexpiry=tokenexpiry
await user.save({validateBeforeSave:false})

const resetUrl=`${process.env.CLIENT_URL}/reset-password/${unhashedtoken}`

const mailgencontent=forgotPasswordMail(user.name,resetUrl)
const options={
    email:user.email,
    subject:"Reset your ATLAS password",
    mailgencontent,
}

await sendemail(options)

return res
    .status(200)
    .json(new ApiResponse(200,{},"Password reset link sent to your email"))

})
const resetPassword=asyncHandler(async(req,res)=>{
    const {token}=req.params
    const {newPassword}=req.body

    if(!token){
        throw new ApiError(400,"Reset token is required");
    }
    if(!newPassword){
        throw new ApiError(400,"New password is required");
    }

    // Hash the incoming token to compare with hashed one in DB
    const hashedToken=crypto.createHash("sha256").update(token).digest("hex")

    // Find user with valid token that hasn't expired
    const user=await User.findOne({
        forgotPasswordtoken:hashedToken,
        forgotPasswordexpiry:{$gt:Date.now()}
    })

    if(!user){
        throw new ApiError(400,"Reset token is invalid or has expired");
    }

    // Change password and clear the reset token fields
    user.password=newPassword
    user.forgotPasswordtoken=undefined
    user.forgotPasswordexpiry=undefined
    await user.save({validateBeforeSave:false})

    return res
        .status(200)
        .json(new ApiResponse(200,{},"Password reset successfully"))
})

export {googleLogin,googleCallback,CompleteProfile,register,Login,getCurrentUser,Logout,changePassword,VerifyEmail,forgotPasswordRequest,resetPassword};
