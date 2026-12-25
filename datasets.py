from pathlib import Path
from urllib.request import urlretrieve
import numpy as np, gzip, hashlib,os
root=Path(os.getenv('VISTARA_DATA','cache'))
root.mkdir(exist_ok=True)
def fetch(url,md5):
 p=root/url.split('/')[-1]
 if not p.exists():urlretrieve(url,p)
 if hashlib.md5(p.read_bytes()).hexdigest()!=md5:raise ValueError(str(p)+' checksum mismatch')
 return p
def load(name):
 if name=='digits':
  z=np.load(fetch('https://storage.googleapis.com/tensorflow/tf-keras-datasets/mnist.npz','8a61469f7ea1b51cbae51d4f78837e45'))
  return [z[k] for k in ['x_train','y_train','x_test','y_test']]
 out=[]
 for k,h in zip(['train-images-idx3-ubyte','train-labels-idx1-ubyte','t10k-images-idx3-ubyte','t10k-labels-idx1-ubyte'],['8d4fb7e6c68d591d4c3dfef9ec88bf0d','25c81989df183df01b3e8a0aad5dffbe','bef4ecab320f06d8554ea6380940ec79','bb300cfdad3c16e7a12a480ee83cd310']):
  p=fetch('https://storage.googleapis.com/tensorflow/tf-keras-datasets/'+k+'.gz',h)
  data=gzip.decompress(p.read_bytes());im='images' in k
  out.append(np.frombuffer(data,np.uint8,offset=16 if im else 8).reshape((-1,28,28) if im else (-1,)))
 return out
if __name__=='__main__':
 for n in ['digits','fashion']:
  try:print(n,[a.shape for a in load(n)],flush=True)
  except Exception as e:print(e,flush=True)
