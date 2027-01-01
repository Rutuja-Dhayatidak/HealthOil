import pathlib,subprocess,json,concurrent.futures,time,os
ROOT=pathlib.Path(__file__).resolve().parents[3]; OUT=ROOT/'docs/testing/evidence'
def run(app,action):
 start=time.time(); args=['npm.cmd']+({'build':['run','build','--','--outDir',str(OUT/'builds'/app)],'lint':['run','lint'],'audit':['audit','--json'],'dependencies':['ls','--depth=0','--json']}[action])
 env=os.environ.copy()
 for k in list(env):
  if k.startswith('VITE_'): del env[k]
 env.update(VITE_API_URL='/api',VITE_API_BASE_URL='/api')
 try:
  p=subprocess.run(args,cwd=ROOT/app,env=env,capture_output=True,text=True,encoding='utf-8',errors='replace',timeout=180)
  text=p.stdout+'\n'+p.stderr; code=p.returncode
 except subprocess.TimeoutExpired: text='Command exceeded 180 seconds'; code=124
 (OUT/f'{app}-{action}.log').write_text(text,encoding='utf-8')
 return dict(application=app,action=action,exit_code=code,seconds=round(time.time()-start,3),evidence=f'evidence/{app}-{action}.log')
jobs=[(a,x) for a in ['backend','frontend','admin','vendor'] for x in ['dependencies','audit']]+[(a,x) for a in ['frontend','admin','vendor'] for x in ['build','lint']]
with concurrent.futures.ThreadPoolExecutor(max_workers=4) as pool: results=list(pool.map(lambda j:run(*j),jobs))
(OUT/'checks.json').write_text(json.dumps(results,indent=2),encoding='utf-8')
print(json.dumps(results))
