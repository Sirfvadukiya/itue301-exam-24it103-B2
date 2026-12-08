import jwt from 'jsonwebtoken';
import User from '../models/User.js';
export async function authenticate(req,res,next){
  try{
    const token=req.headers.authorization?.startsWith('Bearer ')?req.headers.authorization.slice(7):null;
    if(!token) return res.status(401).json({success:false,message:'Authentication token required'});
    const payload=jwt.verify(token,process.env.JWT_SECRET);
    const user=await User.findById(payload.sub).select('-password');
    if(!user||!user.active) return res.status(401).json({success:false,message:'Account is unavailable'});
    req.user=user; next();
  }catch(err){return res.status(401).json({success:false,message:'Invalid or expired token'});}
}
export const allowRoles=(...roles)=>(req,res,next)=>roles.includes(req.user?.role)?next():res.status(403).json({success:false,message:'You are not allowed to perform this action'});
