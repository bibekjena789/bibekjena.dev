"""Training script extracted from the saved master notebook; raw-data rerun not performed in this workspace. Writes to new_training_results to avoid overwriting supplied results."""
import matplotlib
matplotlib.use("Agg")
from pathlib import Path
import numpy as np,pandas as pd,matplotlib.pyplot as plt,shutil
from sklearn.model_selection import train_test_split,GridSearchCV
from sklearn.compose import ColumnTransformer
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler,OneHotEncoder,PolynomialFeatures
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression,Lasso,Ridge,LogisticRegression
from sklearn.metrics import mean_squared_error,mean_absolute_error,r2_score,balanced_accuracy_score
from threadpoolctl import threadpool_limits
from matplotlib.backends.backend_pdf import PdfPages
from IPython.display import display,FileLink

SPECS=[('Diamonds', None, 'price', []), ('Texas_Housing', None, 'median', ['volume', 'date']), ('California_Housing', None, 'MedHouseVal', []), ('Concrete', 165, 'Concrete compressive strength', []), ('Airfoil', 291, 'Scaled sound pressure level', []), ('Power_Plant', 294, 'PE', []), ('Bike_Sharing', 275, 'cnt', ['casual', 'registered', 'instant', 'dteday']), ('Energy_Efficiency', 242, 'Y1', ['Y2']), ('Appliances_Energy', 374, 'Appliances', ['date', 'rv1', 'rv2']), ('Wine_Quality', 186, 'quality', [])]

def load(name,uid,target,drop):
    if name in ['Diamonds','Texas_Housing']:
        import importlib.util
        root=Path(importlib.util.find_spec('plotnine').origin).parent/'data'
        d=pd.read_csv(root/('diamonds.csv' if name=='Diamonds' else 'txhousing.csv'))
    elif name=='California_Housing':
        from sklearn.datasets import fetch_california_housing
        d=fetch_california_housing(as_frame=True).frame
    else:
        from ucimlrepo import fetch_ucirepo
        u=fetch_ucirepo(id=uid)
        d=pd.concat([u.data.features,u.data.targets],axis=1)
        if target not in d:
            print('Available targets:',u.data.targets.columns.tolist())
            if len(u.data.targets.columns)==1: target=u.data.targets.columns[0]
            else: raise ValueError('Set target explicitly')
    d=d.dropna(subset=[target]).reset_index(drop=True)
    return d.drop(columns=[target]+drop,errors='ignore'),pd.to_numeric(d[target])


def run(spec):
    name,uid,target,drop=spec
    X,y=load(*spec)
    rows=[]
    for seed in range(10):
        a,t=train_test_split(np.arange(len(y)),test_size=.25,random_state=seed)
        f,c=train_test_split(a,test_size=1/3,random_state=seed)
        assert not (set(f)&set(c) or set(f)&set(t) or set(c)&set(t))
        num=X.select_dtypes(include='number').columns.tolist()
        cat=[k for k in X if k not in num]
        def prep():
            return ColumnTransformer([('n',make_pipeline(SimpleImputer(strategy='median'),StandardScaler()),num),('c',make_pipeline(SimpleImputer(strategy='most_frequent'),OneHotEncoder(handle_unknown='ignore',sparse_output=False)),cat)])
        def record(label,p,acc=np.nan):
            rows.append([name,seed,len(y),label,np.sqrt(mean_squared_error(y.iloc[t],p)),mean_absolute_error(y.iloc[t],p),r2_score(y.iloc[t],p),acc])
        for label,est in [('OLS',LinearRegression()),('L1',Lasso(max_iter=10000)),('L2',Ridge())]:
            pipe=make_pipeline(prep(),est)
            if label!='OLS':
                pipe=GridSearchCV(pipe,{label.lower().replace('l1','lasso').replace('l2','ridge')+'__alpha':[.01,.1,1,10,100]},cv=3,scoring='neg_mean_squared_error')
            pipe.fit(X.iloc[f],y.iloc[f]); pred=pipe.predict(X.iloc[t]);record(label,pred)
            if label=='OLS':
                e=y.iloc[c].to_numpy()-pipe.predict(X.iloc[c]); R=np.sqrt(np.mean(e**2))
                # Quadratic numeric features, categorical main effects
                transform=ColumnTransformer([('n',make_pipeline(SimpleImputer(strategy='median'),StandardScaler(),PolynomialFeatures(2,include_bias=False),StandardScaler()),num),('c',make_pipeline(SimpleImputer(strategy='most_frequent'),OneHotEncoder(handle_unknown='ignore',sparse_output=False)),cat)])
                clf=make_pipeline(transform,LogisticRegression(max_iter=2000))
                clf.fit(X.iloc[c],e>0);q=clf.predict_proba(X.iloc[t])[:,1]
                acc=balanced_accuracy_score(y.iloc[t].to_numpy()>pred,q>=.5)
                record('Original',pred+R*np.where(q>=.5,1,-1),acc)
                record('Updated',pred+R*(2*q-1),acc)
    return pd.DataFrame(rows,columns=['dataset','seed','n','model','RMSE','MAE','R2','sign_balanced_accuracy'])


def main():
    out=Path(__file__).resolve().parents[1]/'new_training_results'/'CLI_Master_All_10';out.mkdir(parents=True,exist_ok=True)
    results=[]; failures=[]
    with threadpool_limits(limits=1):
        for spec in SPECS:
            try:
                a=run(spec); b=run(spec)
                assert np.allclose(a[['RMSE','MAE','R2']],b[['RMSE','MAE','R2']])
                assert len(a)==50 and not a.duplicated(['seed','model']).any()
                results.append(a); print(spec[0], 'repeat check passed')
            except Exception as e:
                failures.append((spec[0],str(e)));print(spec[0],e)
    pd.DataFrame(failures,columns=['dataset','error']).to_csv(out/'failures.csv',index=False)
    if not results: raise RuntimeError('No successful datasets')
    r=pd.concat(results);r.to_csv(out/'runs.csv',index=False)
    s=r.groupby(['dataset','model'])[['RMSE','MAE','R2','sign_balanced_accuracy']].agg(['mean','std']);s.to_csv(out/'summary.csv');print(s.to_string())
    comparisons=[]
    with PdfPages(out/'graphs.pdf') as pdf:
        for name,g in r.groupby('dataset'):
            w=g.pivot(index='seed',columns='model',values='RMSE')
            for m in ['Original','Updated']:
                for baseline in ['OLS','L1','L2']:
                    comparisons.append([name,m,baseline,100*(1-w[m].mean()/w[baseline].mean()),int((w[m]<w[baseline]).sum())])
            for metric in ['RMSE','MAE','R2']:
                fig,ax=plt.subplots(figsize=(8,4))
                g.groupby('model')[metric].mean().reindex(['Original','Updated','OLS','L1','L2']).plot.bar(ax=ax)
                ax.set_title(name+' — '+metric);fig.tight_layout();pdf.savefig(fig);fig.savefig(out/f'{name}_{metric}.png');plt.close(fig)
    pd.DataFrame(comparisons,columns=['dataset','model','baseline','improvement_pct','wins']).to_csv(out/'comparisons.csv',index=False)
    print(shutil.make_archive(str(out),'zip',out))


if __name__ == "__main__":
    main()
