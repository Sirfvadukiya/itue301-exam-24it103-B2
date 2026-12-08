import 'dotenv/config';import express from 'express';import cors from 'cors';import morgan from 'morgan';import rateLimit from 'express-rate-limit';
import {connectDB} from './config/db.js';import {connectCache} from './services/cache.js';import authRoutes from './routes/auth.js';import doctorRoutes from './routes/doctors.js';import appointmentRoutes from './routes/appointments.js';import metricsRoutes from './routes/metrics.js';
const app=express();app.use(cors({origin:process.env.CLIENT_ORIGIN?.split(',')||'http://localhost:5173'}));app.use(express.json({limit:'1mb'}));app.use(morgan('dev'));app.use('/api/auth',rateLimit({windowMs:15*60*1000,max:100}));
const health=(req,res)=>res.json({status:'ok',service:'MedSlot Clinic Appointment Booking System',timestamp:new Date().toISOString()});app.get('/api/health',health);app.get('/api/v1/health',health);
// Versioned routes required by the practical; short aliases are retained for the included UI.
app.use('/api/v1/auth',authRoutes);app.use('/api/v1/doctors',doctorRoutes);app.use('/api/v1/appointments',appointmentRoutes);app.use('/api/v1/metrics',metricsRoutes);
app.use('/api/auth',authRoutes);app.use('/api/doctors',doctorRoutes);app.use('/api/appointments',appointmentRoutes);app.use('/api/metrics',metricsRoutes);
app.use((req,res)=>res.status(404).json({success:false,message:'Route not found'}));
app.use((err,req,res,next)=>{console.error(err);const status=err.name==='ValidationError'?400:500;res.status(status).json({success:false,message:status===400?err.message:'Internal server error',...(process.env.NODE_ENV==='development'?{detail:err.message}:{})});});
const port=process.env.PORT||6000;
connectDB().then(connectCache).then(()=>app.listen(port,()=>console.log(`MedSlot API running at http://localhost:${port}`))).catch(err=>{console.error('Startup failed:',err.message);process.exit(1);});
