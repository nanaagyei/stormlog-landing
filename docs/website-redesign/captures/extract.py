"""Reduce raw Stormlog exports to the points the site draws. Run from the directory
holding retained.json, detached.json and run2.jsonl. Hostnames and paths are dropped."""
import json
from pathlib import Path
OUT=Path(__file__).resolve().parents[3]/'src/data/captures.json'
out={'training':{},'inference':{}}
for m in ['retained','detached']:
    ev=json.load(open(f'{m}.json')); t0=ev[0]['timestamp_ns']
    sec=lambda e: round((e['timestamp_ns']-t0)/1e9,2)
    s=[e for e in ev if e['event_type'] in('sample','allocation','deallocation','peak')]
    pts={}
    for e in s: pts[sec(e)]=[round(e['allocator_allocated_bytes']/2**20,1),round(e['allocator_reserved_bytes']/2**20,1)]
    ph=[[ (e['context']).split(': ')[1],e['event_type'],sec(e)] for e in ev if e['event_type'].startswith('phase_')]
    phases=[]
    for n,k,t in ph:
        if k=='phase_enter': phases.append({'name':n,'start':t})
        else: phases[-1]['end']=t
    out['training'][m]={'points':[[k,*v] for k,v in sorted(pts.items())],'phases':phases}
r=[json.loads(l) for l in open('run2.jsonl')]
q=sorted([x for x in r if x['event_type']=='infer.request' and x['phase']=='measured'],key=lambda x:x['intended_at_ns']); t0=q[0]['intended_at_ns']
out['inference']={'sloTtftMs':500,'requests':[[round((x['intended_at_ns']-t0)/1e9,2),round(x['ttft_ms']),round(x['e2e_latency_ms']),x['in_flight_at_dispatch']] for x in q]}
json.dump(out,open(OUT,'w'),separators=(',',':'))
for m in out['training']: print(m,len(out['training'][m]['points']),out['training'][m]['phases'],max(p[1] for p in out['training'][m]['points']))
print(out['inference']['requests'][::10], max(p[1] for p in out['inference']['requests']), sum(p[1]<=500 for p in out['inference']['requests']))
