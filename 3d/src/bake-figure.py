import numpy as np, json, sys
from PIL import Image
from scipy import ndimage as ndi
from scipy.spatial import Delaunay
from skimage import morphology as m, measure
from shapely.geometry import Polygon, MultiPoint, Point
from shapely.ops import voronoi_diagram
from pathlib import Path
R=str(Path(__file__).resolve().parents[2])+'/'
im=np.asarray(Image.open(R+'whole-patient.jpg').convert('RGB')).astype(float)
mask=im.max(2)>28
mask[:, :255]=0; mask[:, 552:]=0
mask=ndi.binary_fill_holes(m.binary_closing(mask,m.disk(3)))
mask=m.binary_opening(mask,m.disk(13))
lab=measure.label(mask); k=np.argmax(np.bincount(lab.ravel())[1:])+1
mask=lab==k
# the arm/torso gaps are real: remove anything truly black again
dark=m.binary_opening(im.max(2)<24,m.disk(2)); mask&=~dark
lab=measure.label(mask); mask=lab==(np.argmax(np.bincount(lab.ravel())[1:])+1)
c=max(measure.find_contours(np.pad(mask,1).astype(float),.5),key=len)-1
P=Polygon(np.c_[(c[:,1]-407)/100,(227-c[:,0])/100]).buffer(0)
if P.geom_type!='Polygon': P=max(P.geoms,key=lambda g:g.area)
P=P.buffer(.03).buffer(-.03).simplify(.006)
seeds=[(385,62),(430,62),(385,112),(432,108),(392,150),(425,160),(470,188),(343,215),(398,205),(437,218),(305,270),(368,268),(446,262),(484,222),(505,262),(400,302),(352,315),(447,312),(312,330),(510,320),(300,390),(515,385),(360,378),(415,360),(455,385),(400,405)]
S=MultiPoint([((x-407)/100,(227-y)/100) for x,y in seeds])
pal=np.array([[52,70,92],[96,108,122],[231,165,42]])
rng=np.random.default_rng(4)
B=P.exterior
def z(x,y):
    d=B.distance(Point(x,y)); R=.5; d=min(d,R); return float(np.sqrt(max(R*R-(R-d)**2,0)))
out=[]
for cell in voronoi_diagram(S,envelope=P.buffer(2)).geoms:
    si=[i for i,p in enumerate(S.geoms) if cell.contains(p)][0]
    sx,sy=seeds[si]; px=im[sy-4:sy+5,sx-4:sx+5].reshape(-1,3).mean(0)
    ci=int(np.argmin(((pal-px)**2).sum(1)))
    g=cell.intersection(P)
    for poly in (g.geoms if hasattr(g,'geoms') else [g]):
        if poly.geom_type!='Polygon' or poly.area<.015: continue
        poly=poly.segmentize(.07)
        ring=np.array(poly.exterior.coords)[:-1]
        # torn edge: interior seams wobble, the outline stays true
        rr=[]
        for x,y in ring:
            on=B.distance(Point(x,y))<.012
            if not on: x,y=x+rng.normal(0,.009),y+rng.normal(0,.009)
            rr.append((x,y))
        pp=Polygon(rr).buffer(0)
        if pp.geom_type!='Polygon': pp=max(pp.geoms,key=lambda g:g.area)
        ring=np.array(pp.exterior.coords)[:-1]; n=len(ring)
        x0,y0,x1,y1=pp.bounds
        pts=[(x,y) for i,y in enumerate(np.arange(y0,y1,.085)) for x in np.arange(x0+(i%2)*.0425,x1,.085) if pp.buffer(-.035).contains(Point(x,y))]
        V=np.vstack([ring,np.array(pts).reshape(-1,2)])
        tri=[t for t in Delaunay(V).simplices if pp.buffer(1e-4).contains(Point(V[t].mean(0)))]
        tri2=[]
        for a,b,cc in tri:
            A=(V[b]-V[a]); C=(V[cc]-V[a])
            tri2+= [int(a),int(b),int(cc)] if A[0]*C[1]-A[1]*C[0]>0 else [int(a),int(cc),int(b)]
        out.append(dict(c=ci,n=n,v=[round(float(q),3) for x,y in V for q in (x,y,z(x,y))],t=tri2))
json.dump(out,open(sys.argv[1],'w'),separators=(',',':'))
print(len(out),sum(len(o['v'])//3 for o in out),sum(len(o['t'])//3 for o in out),P.bounds,[o['c'] for o in out])
from PIL import ImageDraw
I=Image.new('RGB',(600,900),'black');D=ImageDraw.Draw(I)
for o in out:
    q=[(300+o['v'][i*3]*200,430-o['v'][i*3+1]*200) for i in range(o['n'])]
    D.polygon(q,fill=tuple(map(int,pal[o['c']])),outline='white')
I.save('/private/tmp/claude-501/s/429556169512/scratchpad/bake/fig.png')
