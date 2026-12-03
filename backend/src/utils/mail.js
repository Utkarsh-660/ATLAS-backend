

import Mailgen from "mailgen";
import nodemailer from "nodemailer"
import { ApiError } from "./ApiError.js";
import { GMAIL_APP_PASSWORD,GMAIL_USER } from "../constants.js";

const transporter=nodemailer.createTransport({
    host:"smtp.gmail.com"  ,
    port:587 ,
    secure:false   ,
    auth:{
        user:process.env.GMAIL_USER,
        pass:process.env.GMAIL_APP_PASSWORD

    }
})

const sendemail=async function(options){
   
const mailGenerator=new Mailgen({
    theme:'default',
    product:{
        name:'IPU ATLAS',
        link:'http://localhost:PORT'
    }
})

const emailText=mailGenerator.generatePlaintext(options.mailgencontent)
const emailHtml=mailGenerator.generate(options.mailgencontent)



const mail={
    from:`"Task Manager"<${process.env.GMAIL_USER}`,
    to:options.email,
    subject:options.subject,
    text:emailText,
    html:emailHtml}
    
    try{
        await transporter.sendMail(mail)
        console.log("MESSAGE SEND SUCCESSFULLY")
    }
   catch(err){
    console.log(`error:${err}||Something went wrong`)
    throw new ApiError(500,"Something went wrong while sending the emaiil")
   }
};






const userVerificationMail = (name, verificationUrl) => {
    return {
        body: {
            name,
            intro: "Welcome to ATLAS! Please verify your email address to get started.",
            action: [
                {
                    instructions: "Click the button below to verify your email. This link expires in 20 minutes.",
                    button: {
                        color: "#4F46E5",
                        text: "Verify my email",
                        link: verificationUrl,
                    },
                },
            ],
        },
    };
};

const forgotPasswordMail = (name, resetUrl) => {
    return {
        body: {
            name,
            intro: "We received a request to reset your ATLAS account password.",
            action: [
                {
                    instructions: "Click the button below to reset your password. This link expires in 20 minutes. If you did not request a password reset, ignore this email.",
                    button: {
                        color: "#E53E3E",
                        text: "Reset my password",
                        link: resetUrl,
                    },
                },
            ],
        },
    };
};

export { userVerificationMail, forgotPasswordMail, sendemail };
