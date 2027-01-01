const multer = require('multer');
const path = require('path');
const cloudinary = require('cloudinary').v2;
const VendorProduct = require('../models/VendorProduct');
const { positiveInteger } = require('../config/security');
const fail = message => Object.assign(new Error(message), { status: 415 });
function contentType(buffer) {
  if (buffer.length >= 45 && buffer.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]))) {
    let offset=8, hasHeader=false, hasData=false;
    while(offset+12<=buffer.length) {
      const length=buffer.readUInt32BE(offset),type=buffer.toString('ascii',offset+4,offset+8);
      if(length>buffer.length-offset-12)return null;
      if(offset===8) {
        if(type!=='IHDR'||length!==13)return null;
        const width=buffer.readUInt32BE(offset+8),height=buffer.readUInt32BE(offset+12);
        if(!width||!height||width*height>25000000)return null;
        hasHeader=true;
      }
      if(type==='IDAT'&&length>0)hasData=true;
      if(type==='IEND')return length===0&&offset+12===buffer.length&&hasHeader&&hasData?'image/png':null;
      offset+=length+12;
    }
    return null;
  }
  if (buffer.length >= 16 && buffer[0]===255 && buffer[1]===216 && buffer[2]===255 && buffer[buffer.length-2]===255 && buffer[buffer.length-1]===217) return 'image/jpeg';
  if (buffer.length >= 20 && buffer.toString('ascii',0,4)==='RIFF' && buffer.toString('ascii',8,12)==='WEBP' && buffer.readUInt32LE(4)+8===buffer.length) return 'image/webp';
  if (buffer.length >= 16 && buffer.toString('ascii',0,5)==='%PDF-' && buffer.subarray(-1024).toString('latin1').includes('%%EOF')) return 'application/pdf';
  return null;
}
const extensions = { 'image/png': ['.png'], 'image/jpeg': ['.jpg','.jpeg'], 'image/webp': ['.webp'], 'application/pdf': ['.pdf'] };
function secureUpload(kind) {
  const kyc = kind === 'kyc';
  const allowed = kyc ? ['image/png','image/jpeg','application/pdf'] : ['image/png','image/jpeg','image/webp'];
  const fields = kyc ? [{name:'document',maxCount:1}] : kind==='product' ? [{name:'mainImage',maxCount:1},{name:'gallery',maxCount:5}] : ['logo','image','banner','cover'].map(name=>({name,maxCount:1}));
  const maxFiles = kyc ? 1 : kind==='product' ? 6 : 4;
  const parser = multer({ storage: multer.memoryStorage(), limits: { fileSize: positiveInteger(kyc?'KYC_UPLOAD_MAX_BYTES':'IMAGE_UPLOAD_MAX_BYTES',5*1024*1024,10*1024*1024), files:maxFiles, fields:20, parts:maxFiles+20, fieldSize:64*1024 }, fileFilter(req,file,done) {
    done(allowed.includes(file.mimetype) && extensions[file.mimetype].includes(path.extname(file.originalname).toLowerCase()) ? null : fail('Unsupported upload format'), allowed.includes(file.mimetype));
  }}).fields(fields);
  return (req,res,next) => parser(req,res,async err => {
    if(err)return next(err.code || err.status ? err : Object.assign(new Error('Malformed multipart upload'), { status: 400 }));
    const files=Object.values(req.files || {}).flat();
    try {
      if(!files.length)throw Object.assign(new Error('At least one file is required'),{status:400});
      if(kyc && !['PAN_CARD','GST_CERTIFICATE','BUSINESS_PROOF','OWNER_ID'].includes(req.body.documentType)) throw Object.assign(new Error('Invalid document type'),{status:400});
      // Validate every file before any network/storage call.
      for(const file of files)if(contentType(file.buffer)!==file.mimetype)throw fail('Upload content does not match the declared file type');
      if(files.length && !['CLOUDINARY_CLOUD_NAME','CLOUDINARY_API_KEY','CLOUDINARY_API_SECRET'].every(k=>process.env[k]))throw Object.assign(new Error('Upload service is not configured'),{status:503});
      for(const file of files) {
        const result=await new Promise((resolve,reject)=>{
          const stream=cloudinary.uploader.upload_stream({folder:kyc?'HealthOil_KYC':kind==='product'?'HelthOil_Products':'HelthOil',resource_type:'auto',type:kyc?'authenticated':'upload'},(error,result)=>error?reject(error):resolve(result));
          stream.end(file.buffer);
        });
        if(kyc && result.type!=='authenticated')throw new Error('Private upload policy was not applied');
        Object.assign(file,{path:result.secure_url,filename:result.public_id,cloudinaryResourceType:result.resource_type,cloudinaryFormat:result.format,deliveryType:result.type});
        delete file.buffer;
      }
      if(kyc)req.file=files[0];
      if(kind==='profile')req.files=files;
      next();
    } catch(error){next(error.status?error:Object.assign(new Error('Upload service failed'),{status:502}));}
  });
}
async function ownProductUpload(req,res,next) {
  try { if(!await VendorProduct.exists({_id:req.params.id,vendor:req.user.id}))return res.status(404).json({success:false,message:'Product not found'});next(); }
  catch {res.status(400).json({success:false,message:'Invalid product ID'});}
}
module.exports={secureUpload,contentType,ownProductUpload};
