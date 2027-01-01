from pathlib import Path
import json,re,hashlib
ROOT=Path(__file__).resolve().parents[3];P=ROOT/'docs/testing/phase15a';E=P/'evidence'
summary=json.loads((E/'summary.json').read_text());tests=json.loads((E/'regressions.json').read_text());statuses=json.loads((E/'bug-status.json').read_text());preserved=json.loads((E/'preservation.json').read_text())
links=[]
for p in P.glob('*.md'):
 for link in re.findall(r'\]\(([^)]+)\)',p.read_text(encoding='utf-8')):
  if link.startswith(('https://','http://','#')):continue
  if not (p.parent/link.split('#')[0]).exists():links.append({'file':p.name,'target':link})
secrets=[]
for file in ['backend/.env','admin/.env']:
 for line in (ROOT/file).read_text(encoding='utf-8-sig').splitlines():
  m=re.match(r'\s*([A-Z][A-Z0-9_]*)\s*=\s*(.*)',line)
  if m and re.search(r'SECRET|PASSWORD|SMTP_PASS|SMTP_USER|CLOUDINARY_API_KEY|RAZORPAY_KEY_ID|MONGODB_URI',m[1]):
   value=m[2].strip().strip('\"\'')
   if len(value)>=8:secrets.append(value)
leaks=[]
for p in P.rglob('*'):
 if p.is_file() and 'builds' not in p.parts and p.suffix in ['.md','.json','.log','.diff','.py','.js','.jsx','.cjs']:
  text=p.read_text(encoding='utf-8-sig',errors='replace')
  if any(secret in text for secret in secrets):leaks.append(p.relative_to(P).as_posix())
commands=json.loads((E/'commands.json').read_text());syntax=json.loads((E/'syntax.json').read_text());required={'bug_id','original_problem','verified_root_cause','implementation','changed_files','test_ids','expected','actual','evidence','status','remaining_limitations'}
result={
 'required_reports':len(list(P.glob('PHASE_15A_*.md'))),
 'unique_test_ids':len({t['id'] for t in tests})==len(tests),
 'scoped_defects':len(statuses),
 'all_defect_fields_present':all(required.issubset(b) for b in statuses),
 'all_linked_tests_exist':all(tid in {t['id'] for t in tests} for b in statuses for tid in b['test_ids']),
 'test_counts_match':summary['regression_tests_executed']==sum(t['status'] in ['PASS','FAIL'] for t in tests) and summary['regression_tests_passed']==sum(t['status']=='PASS' for t in tests),
 'commands_passed':all(c['exit_code']==0 for c in commands),
 'backend_syntax_passed':all(s['exit_code']==0 for s in syntax),
 'original_audit_preserved':preserved['original_baseline_reports_preserved'],
 'unrelated_logic_preserved':all(preserved['unrelated_core_files_unchanged'].values()),
 'real_environment_preserved':all(preserved['real_env_files_unchanged'].values()),
 'broken_links':links,'secret_value_matches':leaks,
 'concurrent_external_changes_left_intact':preserved['external_concurrent_changes_preserved']
}
result['pass']=all(result[k] for k in ['unique_test_ids','all_defect_fields_present','all_linked_tests_exist','test_counts_match','commands_passed','backend_syntax_passed','original_audit_preserved','unrelated_logic_preserved','real_environment_preserved']) and result['required_reports']==5 and result['scoped_defects']==12 and not links and not leaks
(E/'artifact-verification.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(json.dumps(result));raise SystemExit(0 if result['pass'] else 1)
