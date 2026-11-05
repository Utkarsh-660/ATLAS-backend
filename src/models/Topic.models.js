import mongoose from "mongoose";
import { Schema } from "mongoose";
import mongoosePaginate from "mongoose-paginate-v2"
const TopicSchema=new Schema({
unit:{
    type:Schema.Types.ObjectId,
    ref:"Unit",
    required:true,
},
subject:{
    type:Schema.Types.ObjectId,
    ref:"Subject",
    required:true,
}
,
title:{
    type:String,
    required:true,
},
YouTubeUrl:{
    type:String,
    default:"",
    required:false
}

})

TopicSchema.plugin(mongoosePaginate)
export const Topic=mongoose.model("Topic",TopicSchema);