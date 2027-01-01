const https = require('https');
const cloudinary = require('cloudinary').v2;
const Vendor = require('../models/Vendor');
const { authenticateSession } = require('../services/sessionIdentity');
exports.getPrivateDocument = async (req,res) => {
  let identity;
  try { identity = await authenticateSession(req.headers.authorization?.startsWith('Bearer ') ? req.headers.authorization.slice(7) : ''); }
  catch { return res.status(401).json({success:false,message:'Authentication required'}); }
  if(identity.role!=='ADMIN' && !(identity.role==='VENDOR' && identity.id===req.params.vendorId))return res.status(403).json({success:false,message:'Document access denied'});
  try {
    const vendor=await Vendor.findById(req.params.vendorId);
    const document=vendor?.documents.id(req.params.documentId);
    if(!document)return res.status(404).json({success:false,message:'Document not found'});
    if(document.deliveryType!=='authenticated' || !document.cloudinaryPublicId)return res.status(409).json({success:false,message:'Legacy document requires private-storage migration'});
    const url=cloudinary.utils.private_download_url(document.cloudinaryPublicId,document.cloudinaryFormat,{resource_type:document.cloudinaryResourceType,type:'authenticated',expires_at:Math.floor(Date.now()/1000)+60,attachment:true});
    const upstream=https.get(url,response=>{
      if(response.statusCode!==200){response.resume();return res.status(502).json({success:false,message:'Document delivery failed'});}
      res.set({'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Disposition':'attachment; filename="kyc-document"','Content-Type':response.headers['content-type']||'application/octet-stream'});
      response.on('error',()=>res.destroy());response.pipe(res);
    });
    upstream.setTimeout(15000,()=>upstream.destroy());upstream.on('error',()=>{if(!res.headersSent)res.status(502).json({success:false,message:'Document delivery failed'});else res.destroy();});
  } catch {if(!res.headersSent)res.status(400).json({success:false,message:'Document unavailable'});}
};
