"""Create proposal figures from the verified aggregate CSVs."""
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import numpy as np,pandas as pd,matplotlib.pyplot as plt
ROOT=Path(__file__).resolve().parents[1]
OUT=ROOT/'graphs'
d=pd.read_csv(ROOT/'verification/proposal_summary.csv').set_index('dataset')
plt.rcParams.update({'font.family':'DejaVu Sans','font.size':11,'axes.spines.top':False,'axes.spines.right':False,'axes.labelsize':11,'axes.titlesize':12})
labels=lambda s:s.replace('_',' ')
# One normalized chart, meaningful across units.
d=d.sort_values('vs_OLS_pct')
fig,ax=plt.subplots(figsize=(8.1,5.1))
y=np.arange(len(d)); w=.35
ax.barh(y-w/2,d.Original_vs_OLS_pct,w,label='Original Model',color='#C47C52')
ax.barh(y+w/2,d.vs_OLS_pct,w,label='Updated Model',color='#24766E')
ax.axvline(0,color='#353D45',linewidth=.9)
ax.set_yticks(y,[labels(s) for s in d.index]);ax.set_xlim(-33,25)
ax.set_xlabel('RMSE reduction relative to OLS (%)')
ax.legend(loc='upper left',bbox_to_anchor=(0,1.13),ncol=2,frameon=False)
for i,v in enumerate(d.vs_OLS_pct):ax.text(v+(.5 if v>=0 else -.5),i+w/2,f'{v:+.1f}%',va='center',ha='left' if v>=0 else 'right',fontsize=9,color='#174D47')
ax.grid(axis='x',alpha=.18);fig.tight_layout();fig.savefig(OUT/'proposal_rmse_improvement.png',dpi=220,bbox_inches='tight');plt.close(fig)
# Compare the variants vs all three conventional models through OLS-normalized RMSE.
d=d.sort_values('vs_OLS_pct',ascending=False)
fig,ax=plt.subplots(figsize=(8.2,4.6))
x=np.arange(len(d))
for m,color,marker in [('Original','#C47C52','s'),('Updated','#24766E','o'),('L1','#536989','^'),('L2','#836EA5','D')]:
 ax.plot(x,100*d[m]/d.OLS,marker=marker,linestyle='none',label=m,color=color,markersize=6,alpha=.9)
ax.axhline(100,color='#444',lw=.9,label='OLS = 100');ax.set_xticks(x,[labels(s) for s in d.index],rotation=32,ha='right');ax.set_ylabel('Mean RMSE (% of OLS)');ax.set_ylim(75,132);ax.grid(axis='y',alpha=.2)
ax.legend(ncol=3,frameon=False,loc='upper center',bbox_to_anchor=(.5,1.21));fig.tight_layout();fig.savefig(OUT/'proposal_normalized_rmse.png',dpi=220,bbox_inches='tight');plt.close(fig)
# Mechanism illustration (not data).
p=np.linspace(0,1,401)
fig,ax=plt.subplots(figsize=(7.3,2.8));ax.step(p,np.where(p>=.5,1,-1),where='post',label='Original: direction only',color='#C47C52',lw=2.2)
ax.plot(p,2*p-1,label='Updated: probability-weighted',color='#24766E',lw=2.4)
ax.axhline(0,color='#777',lw=.7);ax.axvline(.5,color='#777',lw=.7,ls='--');ax.set_xlim(0,1);ax.set_ylim(-1.15,1.15);ax.set_xlabel('Estimated probability of a positive residual, q(x)');ax.set_ylabel('Correction / R');ax.set_yticks([-1,0,1]);ax.legend(loc='upper left',frameon=False,fontsize=9);fig.tight_layout();fig.savefig(OUT/'proposal_correction_rule.png',dpi=220,bbox_inches='tight');plt.close(fig)
