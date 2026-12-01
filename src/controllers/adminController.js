import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import Admin from '../models/Admin.js';
export async function adminLogin(req,res,next){
 try {
  const email=String(req.body.email||'').toLowerCase().trim(), password=String(req.body.password||'');
  if(!email||!password) return res.status(400).json({success:false,message:'Email and password are required.'});
  let admin=await Admin.findOne({email});
  if(!admin && process.env.ADMIN_EMAIL && process.env.ADMIN_PASSWORD && email===process.env.ADMIN_EMAIL.toLowerCase()) {
    const passwordHash=await bcrypt.hash(process.env.ADMIN_PASSWORD,12); admin=await Admin.create({email,passwordHash});
  }
  if(!admin || !(await bcrypt.compare(password,admin.passwordHash))) return res.status(401).json({success:false,message:'Invalid email or password.'});
  if(!process.env.JWT_SECRET) return res.status(500).json({success:false,message:'JWT_SECRET is not configured.'});
  const token=jwt.sign({id:admin._id,email:admin.email,role:'admin'},process.env.JWT_SECRET,{expiresIn:'12h'});
  res.json({success:true,token,admin:{email:admin.email}});
 } catch(e){next(e);}
}
