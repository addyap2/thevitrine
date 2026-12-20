# Synthesised sound design for nuit.html (pure stdlib). Writes assets/nuit-synth.wav
import math, random, struct, wave, os
SR=44100; SHIFT=8*.95+5.3-10.2; DUR=21.5+SHIFT; N=int(SR*DUR)
L=[0.0]*N; R=[0.0]*N
random.seed(7)
def add(t0, fn, length, gain=1.0, pan=0.0):
    i0=int(t0*SR); n=int(length*SR)
    gl=gain*math.cos((pan+1)*math.pi/4); gr=gain*math.sin((pan+1)*math.pi/4)
    for k in range(n):
        i=i0+k
        if 0<=i<N:
            v=fn(k/SR); L[i]+=v*gl; R[i]+=v*gr
def tick(t0,g=.35):          # clock tick: bright click
    st={'p':0.0}
    def f(x):
        n=random.uniform(-1,1); hp=n-st['p']; st['p']=n
        return hp*math.exp(-x*260)*.6 + math.sin(2*math.pi*3200*x)*math.exp(-x*400)*.4
    add(t0,f,.05,g)
def kick(t0,g=.9):
    def f(x):
        ph=2*math.pi*(45*x+ (110-45)*(1-math.exp(-x*30))/30)
        return math.sin(ph)*math.exp(-x*9)
    add(t0,f,.5,g)
def whoosh(t0,length,g=.35,rise=True):
    st={'y':0.0}
    def f(x):
        k=x/length; a=0.02+0.25*(k if rise else 1-k)   # one-pole lowpass opening up
        st['y']+=a*(random.uniform(-1,1)-st['y'])
        env=math.sin(math.pi*min(1,k))**1.5
        return st['y']*env*3
    add(t0,f,length,g)
def creak(t0,length,g=.12):
    def f(x):
        fr=180+60*math.sin(x*7)+40*x
        return (1 if math.sin(2*math.pi*fr*x)>0 else -1)*.3*math.sin(math.pi*x/length)*(0.6+0.4*math.sin(x*53))
    add(t0,f,length,g)
def chime(t0,freqs,length,g=.25,decay=2.5):
    def f(x): return sum(math.sin(2*math.pi*fr*x)*(1/(j+1)) for j,fr in enumerate(freqs))*math.exp(-x*decay)*min(1,x*80)
    add(t0,f,length,g)
def pad(t0,length,freqs,g=.08,att=.8,rel=1.0):
    def f(x):
        env=min(1,x/att)*min(1,(length-x)/rel)
        return sum(math.sin(2*math.pi*fr*x+j)*.5+math.sin(2*math.pi*fr*1.003*x)*.5 for j,fr in enumerate(freqs))*env/len(freqs)
    add(t0,f,length,g)

# Synth stem only: the clock ticks and the soft swells under each crossfade.
# The night ambience, window opening and swell come from the logo pack (see mix.sh).
for s in (0,1,2): tick(s+.02)
tick(2.5,.25)
t=5.3
for i in range(8):
    whoosh(t-.1,.7,.14); t+=.95
whoosh(19.0,.5,.12)   # into the cream card (pre-splice timeline)
peak=max(max(abs(v) for v in L),max(abs(v) for v in R)) or 1
os.makedirs('assets',exist_ok=True)
with wave.open('assets/nuit-synth.wav','w') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(b''.join(struct.pack('<hh',int(L[i]/peak*.9*32767),int(R[i]/peak*.9*32767)) for i in range(N)))
print('ok', peak)
