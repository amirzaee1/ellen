import * as T from '../three.module.js'
import {GLTFLoader} from './GLTFLoader.js'
const q=s=>document.querySelector(s),host=q('#space'),frame=q('#fallback'),btns=[...document.querySelectorAll('[data-chapter]')]
const lessons=[
['مفصل زانو',q('#description').textContent,-.65,.09,8.35,[['استخوان ران',-.13,1.9,-.03,0],['کشکک',-.18,.36,1.08,1],['درشت‌نی',.1,-1.64,.12,1],['نازک‌نی',-1.11,-1.32,-.35,0]]],
['غضروف مفصلی','سطح سبز، پوشش صاف انتهای استخوان‌هاست که حرکت را روان‌تر می‌کند. در این نمای آموزشی فاصلهٔ بین اجزا را بیشتر کرده‌ایم تا این پوشش دیده شود.',.55,.29,5.9,[['غضروف ران',.55,.86,.14,1],['غضروف ساق',-.42,-.65,-.08,0]]],
['دو بالشتک میان استخوان‌ها','منیسک داخلی و خارجی، فشار را در مفصل پخش می‌کنند. اینجا از بالا به سطح درشت‌نی نگاه می‌کنید. استخوان ران را موقتاً از تصویر کنار گذاشته‌ایم.',-.15,1.18,4.15,[['خارجی',-.66,.02,-.26,0],['داخلی',.76,-.15,-.34,1]]],
['رباط‌های صلیبی','دو رباط در مرکز مفصل از روی هم می‌گذرند. این دو نوار به پایداری زانو و کنترل حرکت درشت‌نی نسبت به ران کمک می‌کنند. برای وضوح، بیشتر اجزای اطراف پنهان شده‌اند.',-.42,.32,3.8,[['صلیبی قدامی',-.07,.42,-.37,0],['صلیبی خلفی',.24,.32,-.73,1]]],
['شبکهٔ کلاژن در غضروف','در این تصویر شماتیک، رشته‌ها شبکه‌ای دور سلول غضروف ساخته‌اند. کلاژن نوع دو، بخش عمدهٔ کلاژن غضروف مفصلی را تشکیل می‌دهد.',-.18,.12,6.65,[]],
['مارپیچ سه‌تایی','سه زنجیرهٔ پروتئینی به دور هم پیچیده‌اند. در این نمایش ساده، هر زنجیره رنگ خودش را دارد. در مرحلهٔ بعد، چیدمان اتم‌ها را ببینید.',0,.12,6.6,[]],
['۵۶۵ اتم در یک نمونه','این نمونهٔ آزمایشگاهی شبیه کلاژن است. هر گوی یک اتم ثبت‌شده در سه زنجیرهٔ پپتیدی را نشان می‌دهد. رنگ‌ها زنجیره‌ها را از هم جدا می‌کنند. دادهٔ بلورشناسی 1CAG، بدون آب و مواد جانبی.',0,.05,7.55,[]]]
let renderer,scene,cam,root,current=-1,mode=-1,spin=false,turn=0,tilt=0,zoom=1,goal=1,drag,active=true,raf=0,prev=0
const models=new Map(),loader=new GLTFLoader()
const mesh=(g,m)=>new T.Mesh(g,m)
const material=(color,roughness=.42)=>new T.MeshStandardMaterial({color,roughness,metalness:.015,side:T.DoubleSide})
const matrix=new T.Matrix4(),v=new T.Vector3(),world=new T.Group()
function network(){
 const tissue=new T.Group()
 const mat=[0x92e4cf,0x2ba6a2,0xf6d9a8,0x5bcbb6].map(c=>material(c))
 for(let i=0;i<60;i++){
  const pts=[],off=i%15-7,z=(i%7-3)*.125
  for(let n=0;n<40;n++){
   const x=(n/39-.5)*5.3,y=off*.27+.15*Math.sin(2.6*x+i)+.05*Math.sin(5*x+i)
   pts.push(new T.Vector3(x,y,z+.13*Math.cos(i+x*3)))}
  const a=mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),70,.021+.009*(i%3),6,false),mat[i%4])
  a.rotation.z=[.18,.32,1.14,-.4][Math.floor(i/15)];tissue.add(a)}
 const g=new T.SphereGeometry(1,36,24)
 const cell=mesh(g,material(0xffaf7b));cell.scale.set(.84,.59,.56);cell.position.z=.54;cell.rotation.z=.24;tissue.add(cell)
 const nucleus=mesh(g,material(0x9b493e));nucleus.position.set(.13,.04,.94);nucleus.scale.set(.29,.24,.21);tissue.add(nucleus)
 return tissue
}
async function model(i){
 let g=new T.Group()
 if(i===4)return network()
 if(i===6){
 const atoms=await (await fetch('static/atlas/atoms.json')).json()
 atomList=atoms;const geo=new T.SphereGeometry(1,18,12)
 ;[0x5bd9bc,0xff9868,0xffdfaa].forEach((col,id)=>{
 const list=atoms.filter(a=>a[4]===id),ball=new T.InstancedMesh(geo,material(col,.27),list.length)
 list.forEach(([x,y,z,r],k)=>{matrix.makeScale(r,r,r).setPosition(x,y,z);ball.setMatrixAt(k,matrix)})
 g.add(ball)})
 g.rotation.set(-Math.PI/2,0,-.52,'ZXY');return g}
 const m=(await loader.loadAsync(i===5?'static/atlas/helix.glb':'static/atlas/knee.glb')).scene
 if(i===5){m.traverse(o=>{if(o.isMesh)o.material=material([0x51d4b8,0xff9d69,0xffdeb0][Number(o.name[5])],.32)});return m}
 m.traverse(o=>{if(!o.isMesh)return
 const l=o.userData.layer
 o.material=material([0xf1daba,0x25ba99,0x3886e8,0xff8947,0xecc899][l],l===1?.26:.48)
 const c=o.geometry.attributes.color
 if(c){for(let j=0;j<c.count;j++){const v=.43+.57*Math.min(1,(c.getX(j)+c.getY(j)+c.getZ(j))/3);c.setXYZ(j,v,v,v)}c.needsUpdate=true;o.material.vertexColors=true}
 o.userData.initial=o.position.clone()
 })
 return m
}
function activate(i){
 let idx=i<4?0:i
 const m=models.get(idx)
 if(!root||!m)return // still loading: select() calls again
 root.clear()
 root.add(m)
 if(i<4)m.traverse(o=>{
 if(!o.isMesh)return
 let k=o.name,l=o.userData.layer
 o.position.copy(o.userData.initial);o.visible=true;o.material.transparent=false;o.material.opacity=1;o.material.depthWrite=true
 if(i===1){
 if(['femur','cart_femur'].includes(k))o.position.y+=.77
 else if(['tibia','fibula','cart_tibia','lig_post_fib_head'].includes(k))o.position.y-=.53
 else if(!k.startsWith('menisc'))o.visible=false}
 if(i===2)o.visible=['tibia','cart_tibia','menisc_med','menisc_lat','lig_transv_knee'].includes(k)
 if(i===3){o.visible=['lig_acl','lig_pcl','tibia','cart_tibia'].includes(k);if(l!==3){o.material.transparent=true;o.material.opacity=.32;o.material.depthWrite=false}}
 })
 root.position.y=i===3?-.33:0
 lattice.hidden=i!==6;mode=i;turn=lessons[i][2];tilt=lessons[i][3];zoom=goal=1;frame.hidden=true
 q('#pins').replaceChildren();q('#leaders').replaceChildren()
 for(let item of lessons[i][5]){
 const label=document.createElement('span');label.textContent=item[0];q('#pins').append(label)
 const el=document.createElementNS('http://www.w3.org/2000/svg','path');el.setAttribute('stroke','#aed9cdbb');el.setAttribute('fill','none');q('#leaders').append(el)}
 render(0)
}
function render(dt){
 if(mode<0)return
 if(spin&&!drag)turn+=dt*(mode<4?.095:.26)
 zoom+=(goal-zoom)*.19
 const w=host.clientWidth,h=host.clientHeight
 if(!w||!h)return
 const size=lessons[mode][4]*Math.max(1,(mode>=4?.9:.72)*h/w)/zoom
 cam.left=-size*w/h/2;cam.right=-cam.left;cam.top=size/2;cam.bottom=-size/2;cam.updateProjectionMatrix()
 root.rotation.y=-turn;root.rotation.x=tilt;root.rotation.order='XYZ'
 renderer.render(scene,cam)
 const labels=lessons[mode][5]
 labels.forEach(([,x,y,z,side],j)=>{
 const pos=v.set(x,y,z).applyMatrix4(root.matrixWorld).project(cam)
 const a=(pos.x+1)*w/2,b=(1-pos.y)*h/2
 const lx=side?w*.843:w*.155,ly=Math.min(h*.89,Math.max(h*.18,b+(j%2?25:-20)))
 const label=q('#pins').children[j],line=q('#leaders').children[j]
 const hide=b<14||b>h-14||zoom>1.3||!!drag||Math.abs(turn-lessons[mode][2])>.44
 label.hidden=hide;line.style.display=hide?'none':''
 if(hide)return
 label.style.left=lx+'px';label.style.top=ly+'px'
 line.setAttribute('d','M'+(lx+(side?31:-31))+' '+ly+' H'+(lx+(side?-22:22))+' L'+a+' '+b+' m-3,0a3,3 0 1,0 6,0a3,3 0 1,0 -6,0')
 })
}
function loop(t){raf=0;if(!active)return
 const dt=Math.min(.05,(t-prev)/1e3)
 if(dt>=.032){render(dt);prev=t}
 if(spin||Math.abs(zoom-goal)>.002)raf=requestAnimationFrame(loop)}
function kick(){if(!raf&&active)raf=requestAnimationFrame(loop)}
function play(on){
 spin=on;
 q('#spin').textContent=spin?'توقف چرخش':'چرخاندن مدل';
 kick()
}
async function select(i){
 if(i===current)return
 clean();lattice.hidden=i!==6;lattice.open=false;info.textContent=''
 if(current!==-1)document.dispatchEvent(new Event('quiet'))
 current=i;btns.forEach((a,k)=>a.setAttribute('aria-pressed',k===i))
 q('#counter').textContent=(i+1).toLocaleString('fa-IR')+' از ۷';q('#lesson').textContent=lessons[i][0];q('#description').textContent=lessons[i][1]
 q('#voice').dataset.sound='atlas/a'+i;q('#next').textContent=i===6?'برگشت به نمای اول':'نمای بعدی'
 host.setAttribute('aria-label',lessons[i][0]);frame.src='static/atlas/'+(i<4?'poster':'micro')+'.webp'
 let idx=i<4?0:i
 if(!renderer)return fallback(i)
 try{if(!models.has(idx))models.set(idx,await model(idx));if(current===i){activate(i);kick()}}catch(e){console.error(e);fallback(i)}
}
function fallback(i){lattice.hidden=true;frame.hidden=false;mode=-1;q('#gesture').textContent='نمای ثابت · سه‌بعدی در دسترس نیست';host.querySelector('canvas')?.remove();q('#pins').replaceChildren();q('#leaders').replaceChildren();document.querySelectorAll('.stage button').forEach(el=>el.hidden=true);renderer=null;frame.src='static/atlas/layer'+i+'.webp';frame.alt=lessons[i][0]}
btns.forEach((a,i)=>a.onclick=()=>select(i));q('#next').onclick=()=>select((current+1)%7)
q('#spin').onclick=()=>play(!spin)
q('#reset').onclick=()=>{play(false);if(grid)normal();else activate(current)}
q('#plus').onclick=()=>{goal=Math.min(goal*1.25,2.4);kick()}
q('#minus').onclick=()=>{goal=Math.max(goal/1.25,.78);kick()}
host.onpointerdown=e=>{host.setPointerCapture(e.pointerId);play(false);drag=[e.clientX,e.clientY]}
host.onpointermove=e=>{if(!drag)return;turn+=(e.clientX-drag[0])*.012;tilt=T.MathUtils.clamp(tilt+(e.clientY-drag[1])*.007,-1.4,1.4);drag=[e.clientX,e.clientY];render(0)}
host.onlostpointercapture=()=>{drag=null;render(0)}
try{
 renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(2,devicePixelRatio));host.prepend(renderer.domElement)
 scene=new T.Scene();root=world;cam=new T.OrthographicCamera(-4,4,4,-4,.1,80);cam.position.z=16;scene.add(root,new T.HemisphereLight(0xfff6e8,0x89bac5,1.55))
 for(let [x,y,z,col,p] of [[-5,6,6,0xffefda,2.05],[5,1,2,0xb4e3fc,.87],[3,4,-5,0xa0fff0,3.2]]){
 const l=new T.DirectionalLight(col,p);l.position.set(x,y,z);scene.add(l)}
 new ResizeObserver(()=>{if(renderer){renderer.setSize(host.clientWidth,host.clientHeight,false);render(0)}}).observe(host)
 new IntersectionObserver(([e])=>{active=e.isIntersecting;kick()}).observe(host)
}catch{renderer=null}


// 160^3 virtual copies of 1CAG, with a fixed memory ceiling.
const lattice=q('#scale'),selector=q('#atomId'),info=q('#info')
const loc=x=>x.toLocaleString('fa-IR')
const scaleBtns=[...document.querySelectorAll('[data-level]')]
let grid=null,atomList=null
function clean(){
 if(grid){
 root.remove(grid)
 grid.traverse(a=>{a.dispose?.();a.material?.dispose();a.geometry?.dispose()})
 grid=null
 }
}
function normal(){
 clean()
 if(current===6&&models.has(6)){activate(6);q('#gesture').textContent='برای چرخاندن، مدل را بکشید'}
 scaleBtns.forEach(a=>a.setAttribute('aria-pressed','false'))
 info.textContent=''
}
function scale(level){
 const id=Number(selector.value.replace(/[۰-۹٠-٩]/g,x=>x.charCodeAt(0)&15).replace(/[٬, ]/g,''))
 if(!Number.isSafeInteger(id)||id<1||id>160**3*565){info.textContent='عددی بین ۱ و ۲٬۳۱۴٬۲۴۰٬۰۰۰ بنویسید.';return}
 if(!atomList||current!==6)return
 clean();root.clear();root.position.set(0,0,0);grid=new T.Group();root.add(grid)
 goal=zoom=1;turn=0;tilt=0;play(false)
 const n=Math.floor((id-1)/565),idx=(id-1)%565,xyz=[n%160,Math.floor(n/160)%160,Math.floor(n/25600)]
 const [x,y,z,r,group,el]=atomList[idx]
 const unit=new T.SphereGeometry(1,14,10)
 const focus=new T.Vector3(x,y,z),spot=mesh(unit,new T.MeshBasicMaterial({color:0xffe26b}))
 const mark=(pos,size)=>{spot.position.copy(pos);spot.scale.setScalar(size);grid.add(spot)
 const halo=mesh(unit,new T.MeshBasicMaterial({color:0xffc15d,opacity:.22,transparent:true,depthWrite:false}));halo.position.copy(pos);halo.scale.setScalar(size*1.65);grid.add(halo)}
 let txt=''
 if(level===0){
 const pts=[]
 for(let a=0;a<160;a+=4)for(let b=0;b<160;b+=4)for(let c=0;c<160;c+=4)pts.push((a-78)/36,(b-78)/36,(c-78)/36)
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3))
 grid.add(new T.Points(geo,new T.PointsMaterial({color:0x68dacc,size:.023,opacity:.24,transparent:true,depthWrite:false})))
 grid.add(new T.LineSegments(new T.EdgesGeometry(new T.BoxGeometry(4.44,4.44,4.44)),new T.LineBasicMaterial({color:0x9be5d2})))
 mark(new T.Vector3(...xyz.map(e=>(e-79.5)/36)),.14);turn=-.53;tilt=.42
 txt='نقطهٔ زرد، نمونهٔ '+loc(n+1)+' از ۴٬۰۹۶٬۰۰۰ نمونه است. هر نقطهٔ کم‌رنگ نمایندهٔ ۶۴ نمونه است.'
 }else if(level===1){
 const coords=[]
 for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-1;c<=1;c++){
 if([a,b,c].some((d,j)=>xyz[j]+d<0||xyz[j]+d>=160))continue
 coords.push([a,b,c])}
 const obj=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),material(0xffffff),coords.length*565)
 let h=0
 for(const [a,b,c] of coords)for(const [ax,ay,az,rad,j] of atomList){
 obj.setMatrixAt(h,matrix.makeScale(rad*.245,rad*.245,rad*.245).setPosition(a*.95+ax*.245,c*1.84+az*.245,b*.95-ay*.245))
 obj.setColorAt(h++,new T.Color(!a&&!b&&!c?0xffdc74:0x498c82))}
 grid.add(obj);turn=-.32;tilt=.23
 txt='نمونهٔ طلایی و نزدیک‌ترین همسایه‌هایش را می‌بینید. فاصله‌ها برای وضوح بیشتر شده‌اند.'
 }else{
 const balls=new T.InstancedMesh(unit,new T.MeshStandardMaterial({color:0xc0ebe4,transparent:true,opacity:.28,depthWrite:false}),564)
 let a=0
 atomList.forEach(([ax,ay,az,rad],j)=>{if(j!==idx)balls.setMatrixAt(a++,matrix.makeScale(rad,rad,rad).setPosition(ax,ay,az))})
 grid.add(balls);mark(focus,r*1.25);grid.rotation.set(-Math.PI/2,0,-.52,'ZXY')
 txt='گوی طلایی، اتم '+loc(idx+1)+' در نمونهٔ '+loc(n+1)+' است. عنصر '+({N:'نیتروژن',O:'اکسیژن',C:'کربن'})[el]+'، زنجیرهٔ '+['A','B','C'][group]+' .'
 }
 info.textContent=txt+' مختصات شبکه (‌'+xyz.map(i=>loc(i+1)).join('، ')+')'
 scaleBtns.forEach((a,i)=>a.setAttribute('aria-pressed',String(level===i)))
 render(0)
 if(innerWidth<851)q('#space').scrollIntoView({block:'center',behavior:'smooth'})
}
q('#findAtom').onclick=()=>scale(0)
selector.onkeydown=e=>{if(e.key==='Enter')scale(0)}
scaleBtns.forEach((a,i)=>a.onclick=()=>scale(i))
q('#leaveScale').onclick=()=>{lattice.open=false;normal()}
lattice.ontoggle=()=>{if(!lattice.open&&grid)normal()}


play(false);select(0)
