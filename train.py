import torch,mlflow,sys,base64,json,hashlib,numpy as np
from torch import nn
from pathlib import Path
from datasets import load
torch.set_num_threads(4)
mlflow.set_tracking_uri(Path('mlruns').resolve().as_uri())
mlflow.set_experiment('Vistara')
def train(name):
 torch.manual_seed(92)
 x,y,test,labels=load(name)
 x=torch.tensor(x).float().unsqueeze(1)/255
 y=torch.tensor(y).long()
 test=torch.tensor(test).float().unsqueeze(1)/255
 labels=torch.tensor(labels).long()
 model=nn.Sequential(nn.Conv2d(1,12,3,2,1),nn.ReLU(),nn.Conv2d(12,24,3,2,1),nn.ReLU(),nn.Flatten(),nn.Linear(1176,64),nn.ReLU(),nn.Linear(64,10))
 opt=torch.optim.AdamW(model.parameters(),lr=.003)
 history=[]
 with mlflow.start_run(run_name=name+'-v1') as run:
  mlflow.log_params(dict(data=name,seed=92,train=55000,validation=5000,test=10000,version='1.0',epochs=6,lr=.003))
  for epoch in range(6):
   model.train()
   for idx in torch.randperm(55000).split(256):
    batch=x[idx]
    if name=='digits':
     batch=torch.roll(batch,(int(torch.randint(-2,3,())),int(torch.randint(-2,3,()))),(2,3))
    elif torch.rand(())<.5:batch=batch.flip(-1)
    opt.zero_grad()
    loss=nn.functional.cross_entropy(model(batch),y[idx])
    loss.backward(); opt.step()
   model.eval()
   with torch.no_grad():
    v=model(x[55000:])
    val=dict(val_accuracy=(v.argmax(1)==y[55000:]).float().mean().item(),val_loss=nn.functional.cross_entropy(v,y[55000:]).item())
    history.append(val);mlflow.log_metrics(val,step=epoch+1);print(name,epoch,val,flush=True)
  with torch.no_grad():
   preds=torch.cat([model(t).argmax(1) for t in test.split(500)])
   cm=torch.bincount(labels*10+preds,minlength=100).reshape(10,10)
   acc=cm.diag().sum().item()/len(labels)
   f1=(2*cm.diag()/(cm.sum(1)+cm.sum(0))).mean().item()
   mlflow.log_metrics(dict(test_accuracy=acc,macro_f1=f1))
   samples=[]
   for i in range(10):
    for j in torch.where(labels==i)[0][:8]:
     raw=test[j:j+1]
     samples.append([i,base64.b64encode((raw.numpy()*255).round().astype('uint8').tobytes()).decode(),model(raw)[0].tolist()])
   weights=np.concatenate([a.detach().numpy().flatten() for a in model.parameters()]).astype('<f4').tobytes()
   h=hashlib.sha256(weights).hexdigest()
   export=dict(version='1.0',sha256=h,run=run.info.run_id,acc=acc,f1=f1,cm=cm.tolist(),history=history,samples=samples,weights=base64.b64encode(weights).decode())
   file=Path('dist')/(name+'.js')
   file.write_text('const '+name+'='+json.dumps(export,separators=(',',':'))+';')
   Path('models').mkdir(exist_ok=True)
   pt=Path('models')/(name+'-v1.pt')
   torch.save(model.state_dict(),pt)
   mlflow.log_artifact(str(pt));mlflow.log_artifact(str(file));mlflow.log_param('sha256',h)
   print(name,acc,f1,flush=True)
if __name__=='__main__':
 for n in sys.argv[1:] or ['fashion','digits']:train(n)
