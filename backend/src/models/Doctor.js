import mongoose from 'mongoose';
const doctorSchema=new mongoose.Schema({
  name:{type:String,required:true,trim:true},
  specialization:{type:String,required:true,trim:true},
  consultationFee:{type:Number,required:true,min:100,max:2000},
  available:{type:Boolean,default:true},
  bio:{type:String,default:''}
},{timestamps:true});
doctorSchema.index({specialization:1,available:1});
export default mongoose.model('Doctor',doctorSchema);
