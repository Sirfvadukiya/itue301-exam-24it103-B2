import mongoose from 'mongoose';
const userSchema = new mongoose.Schema({
  name:{type:String,required:true,trim:true,minlength:2,maxlength:80},
  email:{type:String,required:true,unique:true,lowercase:true,trim:true,match:/^[^\s@]+@[^\s@]+\.[^\s@]+$/},
  password:{type:String,required:true,minlength:8,select:false},
  phone:{type:String,required:true,match:/^\d{10}$/},
  role:{type:String,enum:['patient','doctor','admin'],default:'patient',required:true},
  active:{type:Boolean,default:true}
},{timestamps:true});
export default mongoose.model('User',userSchema);
