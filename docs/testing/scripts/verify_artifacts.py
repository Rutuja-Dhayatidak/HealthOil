from pathlib import Path
import json,re,hashlib
ROOT=Path(__file__).resolve().parents[3];DOC=ROOT/'docs/testing';E=DOC/'evidence'
cases=json.loads((E/'test-cases.json').read_text(encoding='utf-8'))
summary=json.loads((E/'summary.json').read_text(encoding='utf-8'))
required={'id','application','module','feature','preconditions','steps','expected','actual','status','severity','evidence','source','recommended_fix'}
missing_fields=[x['id'] for x in cases if not required.issubset(x)]
ids=[x['id'] for x in cases]
allowed={'PASS','FAIL','BLOCKED','NOT TESTED','NOT APPLICABLE'}
bad_statuses=[x['id'] for x in cases if x['status'] not in allowed]
broken_links=[]
for p in DOC.glob('*.md'):
 for target in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
  if target.startswith(('https:','http:','#')):continue
  if not (p.parent/target.split('#')[0]).exists():broken_links.append({'file':p.name,'target':target})
inventory=json.loads((E/'inventory.json').read_text(encoding='utf-8'))
changed=[f for f,h in inventory['source_hashes'].items() if not (ROOT/f).exists() or hashlib.sha256((ROOT/f).read_bytes()).hexdigest()!=h]
secret_values=[]
for file in inventory['env_files']:
 for line in (ROOT/file['file']).read_text(encoding='utf-8-sig').splitlines():
  m=re.match(r'\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*)',line)
  if m and re.search(r'SECRET|PASSWORD|SMTP_PASS|SMTP_USER|CLOUDINARY_API_KEY|RAZORPAY_KEY_ID',m[1]):
   value=m[2].strip().strip('\"\'')
   if len(value)>=8:secret_values.append(value)
leaks=[]
for p in DOC.rglob('*'):
 if not p.is_file() or any(k in p.relative_to(DOC).parts for k in ['tools','builds']):continue
 if p.suffix not in ['.json','.md','.log','.py','.cjs','.mjs']:continue
 text=p.read_text(encoding='utf-8-sig',errors='replace')
 if any(value in text for value in secret_values):leaks.append(p.relative_to(DOC).as_posix())
numeric={k:sum(c['status']==k for c in cases) for k in allowed}
output={'numbered_reports':len(list(DOC.glob('[0-9][0-9]_*.md'))),'total_cases':len(cases),'unique_case_ids':len(set(ids)),'missing_required_fields':missing_fields,'invalid_statuses':bad_statuses,'broken_internal_links':broken_links,'changed_original_files':changed,'secret_value_matches':leaks,'counts_agree':all(summary['status_counts'].get(k,0)==v for k,v in numeric.items()) and summary['planned_cases']==len(cases),'screenshots':len(list((E/'screenshots').glob('*.png')))}
output['pass']=output['numbered_reports']==15 and len(ids)==len(set(ids)) and not any([missing_fields,bad_statuses,broken_links,changed,leaks]) and output['counts_agree']
(E/'artifact-verification.json').write_text(json.dumps(output,indent=2),encoding='utf-8')
print(json.dumps(output));raise SystemExit(0 if output['pass'] else 1)
