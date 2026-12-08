// Demonstration worker: run separately with `npm run worker`.
// In production, replace this polling/demo loop with BullMQ or a durable queue.
import 'dotenv/config';import mongoose from 'mongoose';import Appointment from '../models/Appointment.js';
const uri=process.env.MONGO_URI||'mongodb://127.0.0.1:27017/medslot';
await mongoose.connect(uri);console.log('Notification worker started. It checks upcoming booked appointments every 60 seconds.');
async function processUpcoming(){const now=new Date();const until=new Date(now.getTime()+60*60*1000);const upcoming=await Appointment.find({status:'booked',date:{$gte:now,$lte:until}}).populate('patient doctor').limit(100);for(const appt of upcoming){console.log(`[REMINDER DEMO] Appointment ${appt.id}: ${appt.patient?.name} with Dr. ${appt.doctor?.name} at ${appt.timeSlot}`);}}
await processUpcoming();setInterval(()=>processUpcoming().catch(console.error),60000);
