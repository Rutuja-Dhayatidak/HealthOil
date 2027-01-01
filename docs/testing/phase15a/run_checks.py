from pathlib import Path
import subprocess,os,json,concurrent.futures,time
ROOT=Path(__file__).resolve().parents[3];OUT=ROOT/'docs/testing/phase15a/evidence';OUT.mkdir(parents=True,exist_ok=True)
def run(app,args,label):
 env=os.environ.copy();env.update(VITE_API_URL='/api',VITE_API_BASE_URL='/api')
 started=time.monotonic()
 try:
  p=subprocess.run(args,cwd=ROOT/app,env=env,capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=180)
  code=p.returncode;log=p.stdout+'\n'+p.stderr
 except subprocess.TimeoutExpired:code=124;log='Timed out after 180 seconds'
 (OUT/(label+'.log')).write_text(log,encoding='utf-8')
 return {'id':label,'app':app,'exit_code':code,'seconds':round(time.monotonic()-started,2),'evidence':label+'.log'}
jobs=[(a,['npm.cmd','run','build','--','--outDir',str(OUT/'builds'/a)],'build-'+a) for a in ['frontend','admin','vendor']]
jobs.append(('backend',['npm.cmd','run','test:security'],'security-regression'))
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool:results=list(pool.map(lambda j:run(*j),jobs))
(OUT/'commands.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
print(json.dumps(results))
