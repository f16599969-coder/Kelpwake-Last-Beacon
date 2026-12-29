"""Make six one-shot UI and combat effects. Standard library only, no samples."""
from pathlib import Path
import math, wave, random
out = Path(__file__).resolve().parents[1] / 'SourceFX'
out.mkdir(exist_ok=True)
sr = 48000
def emit(name,length,level,body,seed):
    rng = random.Random(seed)
    rumble = air = 0.
    data = []
    n = round(sr*length)
    for j in range(n):
        t = j/sr
        noise = rng.uniform(-1,1)
        rumble += .038*(noise-rumble)
        air += .24*(noise-air)
        # A decaying pitch glide and a soft band-limited puff.
        def bend(base,span=0.,decay=1.,offset=0.):
            s=t-offset
            if s<0: return 0.
            return math.sin(math.tau*(base*s+span*decay*(1-math.exp(-s/decay))))
        y=body(t,bend,rumble,air-rumble)
        data.append(y*min(1.,j/65,(n-1-j)/780))
    scale = 10**(level/20)/max(abs(f) for f in data)
    samples = [round(v*scale*8388607) for v in data]
    assert 1<max(map(abs,samples))<8388607 and samples[0]==samples[-1]==0
    with wave.open(str(out/('S_'+name+'.wav')),'wb') as w:
        w.setparams((1,3,sr,n,'NONE','not compressed'))
        w.writeframes(b''.join(x.to_bytes(3,'little',signed=True) for x in samples))
    print('%-9s %5d frames  %+.1f dBFS peak' % (name,n,level))
e=math.exp
emit('Jet',.136,-14,lambda t,b,l,h:e(-29*t)*(.57*b(295,740,.023)+.26*b(95,125,.012)+.7*h),1)
emit('Burst',.208,-13,lambda t,b,l,h:e(-19*t)*(.5*b(78,231,.019)+1.9*l+1.0*h)+.25*b(424,192,.012,.039)*e(-16*t),2)
emit('Ping',.72,-10,lambda t,b,l,h:e(-6*t)*(.58*b(86,210,.055)+.38*b(875,-570,.16)+l)+e(-3*t)*.19*b(880,-542,.145,.104),3)
emit('Hull',.39,-9,lambda t,b,l,h:e(-12*t)*(1.5*l+1.0*h+.72*b(89,174,.018)+.29*b(384,-100,.01))+.3*b(423)*e(-8*t),4)
emit('Relay',.515,-10,lambda t,b,l,h:e(-7*t)*(.5*b(250,379,.108)+.5*b(244,371,.11)+l)+e(-5*t)*.24*b(250,379,.108,.12),5)
emit('Rise',.645,-12,lambda t,b,l,h:e(-5*t)*(.58*b(954,-769,.076)+.37*b(964,-775,.075)+.7*h)+.13*e(-3*t)*b(972,-756,.076,.137),6)
