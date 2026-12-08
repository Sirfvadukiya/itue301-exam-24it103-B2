import mongoose from 'mongoose';
const appointmentSchema=new mongoose.Schema({
  patient:{type:mongoose.Schema.Types.ObjectId,ref:'User',required:true},
  doctor:{type:mongoose.Schema.Types.ObjectId,ref:'Doctor',required:true},
  date:{type:Date,required:true},
  timeSlot:{type:String,required:true,match:/^(0[9]|1[0-7]):(00|30)$/},
  visitType:{type:String,enum:['in-person','video','free','case-booked','check-in'],default:'in-person'},
  status:{type:String,enum:['booked','checked-in','in-consultation','completed','cancelled'],default:'booked'},
  notes:{type:String,maxlength:500,default:''},
  cancelledAt:{type:Date,default:null}
},{timestamps:true});
appointmentSchema.index({doctor:1,date:1,timeSlot:1});
appointmentSchema.index({doctor:1,date:1,timeSlot:1,status:1});
appointmentSchema.index({patient:1,date:-1});
appointmentSchema.index({date:1,status:1});
export default mongoose.model('Appointment',appointmentSchema);
