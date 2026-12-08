import {Router} from 'express';import {cacheMode} from '../services/cache.js';
const router=Router();router.get('/',(req,res)=>res.json({success:true,cache:cacheMode(),uptimeSeconds:Math.round(process.uptime()),memory:process.memoryUsage(),timestamp:new Date().toISOString()}));export default router;
