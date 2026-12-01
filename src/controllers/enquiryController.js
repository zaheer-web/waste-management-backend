import nodemailer from 'nodemailer';
import { storeEnquiry } from '../utils/storeEnquiry.js';

export async function createEnquiry(req, res, next) {
  try {
    const { name, email, phone, service, message, website } = req.body ?? {};
    // Honeypot field helps reject simple bot submissions.
    if (website) return res.status(200).json({ success: true, message: 'Thank you. Your enquiry has been received.' });
    if (![name, email, phone, service, message].every(v => typeof v === 'string' && v.trim())) {
      return res.status(400).json({ success: false, message: 'Please complete all required fields.' });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' });
    }
    const enquiry = await storeEnquiry({ name: name.trim(), email: email.trim(), phone: phone.trim(), service: service.trim(), message: message.trim() });

    if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: String(process.env.SMTP_SECURE).toLowerCase() === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
      });
      await transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to: process.env.CONTACT_TO_EMAIL || 'wastecarelinks@gmail.com',
        replyTo: email.trim(),
        subject: `New website enquiry — ${service.trim()}`,
        text: `Name: ${name}\nEmail: ${email}\nPhone: ${phone}\nService: ${service}\n\nMessage:\n${message}`
      });
    }
    return res.status(201).json({ success: true, message: 'Thank you! Your enquiry has been submitted.', enquiryId: enquiry._id });
  } catch (error) { next(error); }
}


import { getEnquiries, updateEnquiry, removeEnquiry } from '../utils/storeEnquiry.js';
export async function listEnquiries(req,res,next){try{const items=await getEnquiries();res.json({success:true,data:items,stats:{total:items.length,new:items.filter(x=>x.status==='new'||!x.status).length,contacted:items.filter(x=>x.status==='contacted').length,closed:items.filter(x=>x.status==='closed').length}});}catch(e){next(e);}}
export async function changeEnquiryStatus(req,res,next){try{const {status}=req.body||{};if(!['new','contacted','closed'].includes(status))return res.status(400).json({success:false,message:'Invalid enquiry status.'});const item=await updateEnquiry(req.params.id,{status});if(!item)return res.status(404).json({success:false,message:'Enquiry not found.'});res.json({success:true,data:item,message:'Enquiry status updated.'});}catch(e){next(e);}}
export async function deleteEnquiry(req,res,next){try{const ok=await removeEnquiry(req.params.id);if(!ok)return res.status(404).json({success:false,message:'Enquiry not found.'});res.json({success:true,message:'Enquiry deleted.'});}catch(e){next(e);}}
