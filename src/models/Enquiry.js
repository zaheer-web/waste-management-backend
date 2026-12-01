import mongoose from 'mongoose';
const enquirySchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true,maxlength:100},
  email:{type:String,required:true,trim:true,lowercase:true,maxlength:150},
  phone:{type:String,required:true,trim:true,maxlength:25},
  service:{type:String,required:true,trim:true,maxlength:120},
  message:{type:String,required:true,trim:true,maxlength:2000},
  status:{type:String,enum:['new','contacted','closed'],default:'new'},
  createdAt:{type:Date,default:Date.now}
},{timestamps:false});
export default mongoose.models.Enquiry || mongoose.model('Enquiry',enquirySchema);
