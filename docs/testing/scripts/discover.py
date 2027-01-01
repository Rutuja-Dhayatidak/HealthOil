import pathlib, re, json, hashlib, subprocess
ROOT=pathlib.Path(__file__).resolve().parents[3]
OUT=ROOT/'docs/testing/evidence'
files=[p for p in ROOT.rglob('*') if p.is_file() and not any(x in p.parts for x in ['node_modules','.git','dist','build','.gradle','docs'])]
src=[p for p in files if p.suffix in ['.js','.jsx','.ts','.tsx']]
def rel(p): return p.relative_to(ROOT).as_posix()
def read(p): return p.read_text(encoding='utf-8-sig',errors='replace')
app=read(ROOT/'backend/app.js')
imports=dict(re.findall(r'const\s+(\w+)\s*=\s*require\([\'"]\./routes/(\w+)[\'"]\)',app))
mounts=re.findall(r'app\.use\([\'"]([^\'"]+)[\'"],\s*(\w+)\)',app)
endpoints=[dict(method='GET',endpoint='/',source='backend/app.js',line=app[:app.index('app.get(')].count('\n')+1,role='public',handler='health',models=[])]
for prefix,var in mounts:
 if var not in imports: continue
 p=ROOT/f'backend/routes/{imports[var]}.js'; s=read(p)
 for m in re.finditer(r'router\.(get|post|put|patch|delete)\(\s*[\'"]([^\'"]+)[\'"]\s*,([^\n]*)',s):
  before=s[:m.start()]; tail=m.group(3); inherited=re.findall(r'router\.use\((protect\w*)\)',before)
  guards=' '.join(inherited)+tail
  role='admin' if 'protectAdmin' in guards or prefix.startswith('/api/admin/') else 'vendor' if 'protectVendor' in guards else 'customer' if re.search(r'\bprotect\b',guards) else 'public'
  controllers=[]; models=set(re.findall(r"require\(['\"]\.\./models/(\w+)",s))
  for c in re.findall(r"require\(['\"]\.\./controllers/(\w+)",s):
   cp=ROOT/f'backend/controllers/{c}.js'; cs=read(cp)
   controllers.append(rel(cp)); models.update(re.findall(r"require\(['\"]\.\./models/(\w+)",cs))
  endpoints.append(dict(method=m.group(1).upper(),endpoint=prefix+(m.group(2) if m.group(2)!='/' else ''),source=rel(p),line=before.count('\n')+1,role=role,handler=tail.strip(),controllers=controllers,models=sorted(models)))
routes=[]
for application in ['frontend','admin','vendor']:
 p=ROOT/application/'src/App.jsx'; s=read(p)
 paths=re.findall(r'<Route\s+path="([^"\n]+)"',s)+re.findall(r'<Route\s*\n\s*path="([^"\n]+)"',s)
 if application=='frontend': paths+=['/cart','/checkout']+re.findall(r"\{ path: '([^']+)'",s)
 for path in dict.fromkeys(paths): routes.append(dict(application=application,path=('/'+path if not path.startswith(('/','*')) else path),source=rel(p),kind='wildcard' if path=='*' else 'declared'))
 if application=='admin':
  panel=read(ROOT/'admin/src/admin/AdminPanel.jsx')
  for tab in re.findall(r"\{ id: '([^']+)'",panel): routes.append(dict(application=application,path='/admin/'+tab,source='admin/src/admin/AdminPanel.jsx',kind='resolved tab'))
env=[]
for p in files:
 if p.name.startswith('.env') and 'example' not in p.name:
  # Presence metadata only. Never persist configuration values.
  env.append(dict(file=rel(p),keys=[m.group(1) for m in re.finditer(r'^\s*([A-Z][A-Z0-9_]*)\s*=',read(p),re.M)]))
envrefs={}
for p in src:
 for key in re.findall(r'(?:process\.env|import\.meta\.env)\.([A-Z][A-Z0-9_]*)',read(p)): envrefs.setdefault(key,[]).append(rel(p))
inventory=dict(endpoints=endpoints,routes=routes,models=[rel(p) for p in (ROOT/'backend/models').glob('*.js')],files=[rel(p) for p in files if not p.name.startswith('.env')],env_files=env,env_references=envrefs,source_hashes={rel(p):hashlib.sha256(p.read_bytes()).hexdigest() for p in files if not p.name.startswith('.env')},packages={a:json.loads(read(ROOT/a/'package.json')) for a in ['backend','frontend','admin','vendor','OilFrontend']})
(OUT/'inventory.json').write_text(json.dumps(inventory,indent=2),encoding='utf-8')
print(json.dumps(dict(endpoints=len(endpoints),routes=len(routes),models=len(inventory['models']),env_files=[e['file'] for e in env])))
