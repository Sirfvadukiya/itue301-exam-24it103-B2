import 'dotenv/config';import mongoose from 'mongoose';import bcrypt from 'bcryptjs';import User from './models/User.js';import Doctor from './models/Doctor.js';
await mongoose.connect(process.env.MONGO_URI||'mongodb://127.0.0.1:27017/medslot');
const doctors=[
 {name:'Aarav Mehta',specialization:'Cardiology',consultationFee:700,bio:'Heart health, prevention and cardiovascular care.'},
 {name:'Diya Shah',specialization:'Dermatology',consultationFee:500,bio:'Skin, hair and nail care with a practical treatment plan.'},
 {name:'Rohan Patel',specialization:'Orthopedics',consultationFee:600,bio:'Joint, bone and sports injury consultations.'},
 {name:'Ananya Desai',specialization:'General Medicine',consultationFee:350,bio:'Primary care for everyday health concerns.'},
 {name:'Kabir Joshi',specialization:'Pediatrics',consultationFee:450,bio:'Friendly, family-centred care for children.'},
 {name:'Mira Trivedi',specialization:'Neurology',consultationFee:800,bio:'Assessment and management of neurological conditions.'}
];
for(const d of doctors)await Doctor.updateOne({name:d.name},{$set:d},{upsert:true});
const accounts=[{name:'Demo Patient',email:'patient@medslot.test',password:'Patient@123',phone:'9000000001',role:'patient'},{name:'Dr. Aarav Mehta',email:'doctor@medslot.test',password:'Doctor@123',phone:'9000000002',role:'doctor'},{name:'MedSlot Admin',email:'admin@medslot.test',password:'Admin@123',phone:'9000000003',role:'admin'}];
for(const a of accounts){const {password,...fields}=a;await User.updateOne({email:a.email},{$set:{...fields,password:await bcrypt.hash(password,12),active:true}},{upsert:true});}
console.log('Seed complete. Demo logins: patient@medslot.test / Patient@123; doctor@medslot.test / Doctor@123; admin@medslot.test / Admin@123');await mongoose.disconnect();
