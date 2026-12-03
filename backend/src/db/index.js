import mongoose from "mongoose";
const connectDB = async () => {
    try {
         await mongoose.connect(
            `${process.env.MONGO_URL}/${process.env.DB_NAME}`
        );
       
    } catch (error) {
        console.error("MONGODB connection FAILED: ", error);
        process.exit(1);
    }
};
export default connectDB;