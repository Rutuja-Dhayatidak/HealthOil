from pathlib import Path
p=Path(__file__).parent
s=(p/'runtime.cjs').read_text(encoding='utf-8')
block=s[s.index(" for(const [name,Model]"):s.index(" write('fixture-summary.json'")]
setup='''const {createRequire}=require('module'),path=require('path');
module.exports=async function(ctx){
const {root,models,api,check,accounts}=ctx,pass=accounts.pass,base='http://127.0.0.1:5006';
const user=await models.WebsiteUser.findOne({email:accounts.customer}),other=await models.WebsiteUser.findOne({email:'other@audit.invalid'});
const customerToken=(await api('POST','/api/auth/login',{email:accounts.customer,password:pass})).data.token;
const adminToken=(await api('POST','/api/admin/login',{email:accounts.admin,password:pass})).data.token;
const vendorToken=(await api('POST','/api/vendors/login',{email:accounts.vendor,password:pass})).data.token;
'''
(p/'additional.cjs').write_text(setup+block+'\n};\n',encoding='utf-8')
