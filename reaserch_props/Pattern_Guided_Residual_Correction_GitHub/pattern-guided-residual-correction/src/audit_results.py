"""Audit the uploaded aggregate experiment outputs; does not train models."""
from pathlib import Path
import hashlib, json
import numpy as np
import pandas as pd
ROOT=Path(__file__).resolve().parents[1]
RESULTS=ROOT/'results'
OUT=ROOT/'verification'
MODELS=['Original','Updated','OLS','L1','L2']
BASE=['OLS','L1','L2']
METRICS=['RMSE','MAE','R2','sign_balanced_accuracy']
def audit():
    r=pd.read_csv(RESULTS/'runs.csv')
    saved=pd.read_csv(RESULTS/'summary.csv',header=[0,1],index_col=[0,1])
    compare=pd.read_csv(RESULTS/'comparisons.csv')
    checks=[]
    def check(label,ok):
        assert bool(ok),label
        checks.append({'check':label,'status':'PASS'})
    check('Exactly 10 datasets and 500 model-run records',len(r)==500 and r.dataset.nunique()==10)
    check('Unique dataset, seed, model keys',not r.duplicated(['dataset','seed','model']).any())
    expected={(d,s,m) for d in r.dataset.unique() for s in range(10) for m in MODELS}
    check('Every dataset has all five models on seeds 0–9',set(map(tuple,r[['dataset','seed','model']].to_numpy()))==expected)
    check('Stable positive dataset row counts',r.groupby('dataset').n.nunique().eq(1).all() and r.n.gt(0).all())
    check('Finite RMSE, MAE and R2; nonnegative errors; R2 <= 1',np.isfinite(r[['RMSE','MAE','R2']]).all().all() and r[['RMSE','MAE']].ge(0).all().all() and r.R2.le(1).all())
    check('MAE never exceeds RMSE', (r.MAE<=r.RMSE+1e-10).all())
    # In a common test split RMSE²/(1-R²) equals population variance of actual targets.
    v=r.assign(var=r.RMSE**2/(1-r.R2)).groupby(['dataset','seed'])['var'].agg(['min','max'])
    check('Implied target variance agrees across models per split',np.allclose(v['min'],v['max'],rtol=1e-10))
    a=r.groupby(['dataset','model'])[METRICS].agg(['mean','std'])
    check('Saved means and sample standard deviations match all run metrics',a.index.equals(saved.index) and np.allclose(a,saved,rtol=1e-10,equal_nan=True))
    sign=r.pivot(index=['dataset','seed'],columns='model',values='sign_balanced_accuracy')
    check('Residual sign balanced accuracy in [0,1], identical for both variants and missing for baselines',sign[['Original','Updated']].ge(0).all().all() and sign[['Original','Updated']].le(1).all().all() and np.allclose(sign.Original,sign.Updated) and sign[BASE].isna().all().all())
    w=r.pivot(index=['dataset','seed'],columns='model',values='RMSE')
    calc=[]
    for d,g in w.groupby(level=0):
        for m in MODELS[:2]:
            for b in BASE:
                calc.append((d,m,b,100*(1-g[m].mean()/g[b].mean()),int((g[m]<g[b]).sum())))
    p=pd.DataFrame(calc,columns=compare.columns)
    check('All 60 percentage improvements and split win counts match',p[['dataset','model','baseline']].equals(compare[['dataset','model','baseline']]) and np.allclose(p[['improvement_pct','wins']],compare[['improvement_pct','wins']],rtol=1e-10))
    check('No dataset failures listed in export',pd.read_csv(RESULTS/'failures.csv').empty)
    a.to_csv(OUT/'recomputed_summary.csv'); p.to_csv(OUT/'recomputed_comparisons.csv',index=False)
    avg=r.groupby(['dataset','model'])[['RMSE','MAE','R2']].mean()
    daily=avg.RMSE.unstack()
    gains=100*(1-daily[['OLS','L1','L2']].rdiv(daily.Updated,axis=0))
    gains.columns=['vs_OLS_pct','vs_L1_pct','vs_L2_pct']
    detail=pd.concat([daily,gains],axis=1)
    detail['Original_vs_OLS_pct']=100*(1-daily.Original/daily.OLS)
    detail['Updated_vs_Original_pct']=100*(1-daily.Updated/daily.Original)
    detail['sign_balanced_accuracy']=sign.Updated.groupby(level=0).mean()
    detail['n']=r.groupby('dataset').n.first()
    detail['Updated_wins_all_three']=((w.Updated<w[BASE].min(axis=1)).groupby(level=0).sum())
    detail.to_csv(OUT/'proposal_summary.csv')
    report={'passed_checks':checks,'n_datasets':int(r.dataset.nunique()),'model_records':len(r),'dataset_splits':len(w),'total_dataset_rows':int(detail.n.sum()),'updated_wins_all_three_splits':int((w.Updated<w[BASE].min(axis=1)).sum()),'updated_wins_original_splits':int((w.Updated<w.Original).sum()),'updated_dataset_wins_all_three':int((daily.Updated<daily[BASE].min(axis=1)).sum()),'macro_mean_updated_gain_pct':{b:float((100*(1-daily.Updated/daily[b])).mean()) for b in BASE},'sha256':{f.name:hashlib.sha256(f.read_bytes()).hexdigest() for f in RESULTS.glob('*.csv')},'not_verified':['Raw target/prediction arrays absent; metrics checked for aggregate consistency only.','Independent retraining not performed here; exact versions, split identifiers and Kaggle logs are absent.','Time/group dependence, duplicate rows, target availability, and nonlinear baselines require independent audits.','No confirmatory significance claim; repeated holdout splits overlap.']}
    (OUT/'verification.json').write_text(json.dumps(report,indent=2))
    print(json.dumps(report,indent=2))
    return detail
if __name__=='__main__': audit()
