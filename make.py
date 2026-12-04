from PIL import Image
import json
base='/workspace/sites/yumstep/'
for name,n,box in [('pasta',1,(18,76,357,349)),('toast',2,(22,598,465,835)),('curry',2,(22,1080,464,1317))]:
 Image.open(f'/workspace/scratch/c8bff62fc0eb/upload/{n}.jpg').crop(box).save(base+'dist/'+name+'.jpg')
p=base+'.openai/hosting.json'; d=json.load(open(p)); d['static']={'directory':'dist'}; open(p,'w').write(json.dumps(d))
