import json,sys,subprocess
sql=sys.argv[1]
r=subprocess.run(['curl','-s','-X','POST','https://api.supabase.com/v1/projects/mkdsnnfkkdwdkywnwnjh/database/query','-H','Authorization: Bearer x','-H','Content-Type: application/json','-d',json.dumps({'query':sql})],capture_output=True,text=True)
try:
  d=json.loads(r.stdout)
  if isinstance(d,dict): print(d); sys.exit()
  for row in d: print(json.dumps(row,ensure_ascii=False))
except Exception: print(r.stdout[:2000])
