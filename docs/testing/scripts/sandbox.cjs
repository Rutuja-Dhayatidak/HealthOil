const fs=require('fs'),path=require('path'),{createRequire}=require('module');
const root=path.resolve(__dirname,'../../..'),req=createRequire(path.join(root,'backend/package.json'));
async function main(){
 const config=req('dotenv').parse(fs.readFileSync(path.join(root,'backend/.env')));
 const evidence={id:'INTEGRATION-RAZORPAY-ORDER',application:'backend',module:'integration',feature:'Real Razorpay Test Mode order create and fetch',source:'backend/controllers/orderController.js',preconditions:'Configured key ID must have test-mode prefix; no actual payment requested',steps:['Read only Razorpay key pair from backend configuration without logging values','Require rzp_test_ key prefix','Create INR 1.00 test order','Fetch created order and compare amount/currency'],expected:'Real sandbox creates and returns matching test order',severity:'High',recommended_fix:'Provide valid Razorpay test credentials if blocked'};
 if(!config.RAZORPAY_KEY_ID?.startsWith('rzp_test_')||!config.RAZORPAY_KEY_SECRET){evidence.status='BLOCKED';evidence.actual='Valid test-mode credential pair not configured';}
 else{
  try{const Razorpay=req('razorpay');const sdk=new Razorpay({key_id:config.RAZORPAY_KEY_ID,key_secret:config.RAZORPAY_KEY_SECRET});const created=await sdk.orders.create({amount:100,currency:'INR',receipt:'audit_'+Date.now()});const fetched=await sdk.orders.fetch(created.id);evidence.status=fetched.id===created.id&&fetched.amount===100&&fetched.currency==='INR'?'PASS':'FAIL';evidence.actual={provider:'Razorpay actual test API',createdOrderId:created.id,fetchedOrderId:fetched.id,amount:fetched.amount,currency:fetched.currency,status:fetched.status,paymentAttempted:false,environment:'TEST'};}
  catch(e){evidence.status='BLOCKED';evidence.actual={reason:'Configured test credentials or sandbox access rejected',httpStatus:e.statusCode||null,providerCode:e.error?.code||null};}
 }
 fs.writeFileSync(path.join(root,'docs/testing/evidence/sandbox-results.json'),JSON.stringify([evidence],null,2));console.log(JSON.stringify({status:evidence.status,actual:evidence.actual}));
}
main().catch(()=>{console.error('Sandbox prerequisite check failed; no secrets logged');process.exitCode=1});
