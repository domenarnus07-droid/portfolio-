# © 2026 Domen Arnuš. Vse pravice pridržane.
# Redka mreža superge za prikaz "Kako nastane" na osebni strani: obliko iz trgovine zlije, poredči in doda na konec datoteke.
# Zagon (Python z bpy in numpy): python scripts/mreza.py <domen.bin iz trgovine> public/3d/superga.bin
import gzip, json, struct, sys
import numpy as np
import bpy

surovo = gzip.decompress(open(sys.argv[1], 'rb').read())
d = struct.unpack('<I', surovo[:4])[0]; glava = json.loads(surovo[4:4 + d]); n = glava['tock']; mesto = 4 + d


def beri(vrsta, k):
    global mesto
    a = np.frombuffer(surovo, vrsta, k, mesto); mesto += -(-a.nbytes // 4) * 4
    return a


deli = [beri(v, n * k).reshape(k, n) for v, k in (('<i2', 3), ('i1', 3), ('<u2', 2), ('u1', 4), ('u1', 2), ('<u2', 1))]
lega = np.cumsum(deli[0].astype(np.int64), 1).astype(np.int16).T / 32767 * .25
blago = np.cumsum(deli[4].astype(np.int64), 1).astype(np.uint8)[1]
trikotniki = np.cumsum(beri('<i4', glava['trikotnikov'] * 3).astype(np.int64)).reshape(-1, 3)
print(n, len(trikotniki), {int(b): int((blago[trikotniki[:, 0]] == b).sum()) for b in np.unique(blago)})

# Telo in vezalke poredčimo vsako zase, da tanke vezalke ne izginejo.
V, T = [], []
for maska, cilj in ((blago != 2, 4600), (blago == 2, 1500)):
    t = trikotniki[maska[trikotniki[:, 0]]]
    kje, nov = np.unique(np.round(lega[t.ravel()], 5), axis=0, return_inverse=True); f = nov.reshape(-1, 3)
    f = f[(f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])]
    m = bpy.data.meshes.new('m'); m.from_pydata(kje.tolist(), [], f.tolist()); m.validate(); o = bpy.data.objects.new('o', m); bpy.context.collection.objects.link(o)
    z = o.modifiers.new('zlij', 'WELD'); z.merge_threshold = .0004
    r = o.modifiers.new('redci', 'DECIMATE'); r.ratio = cilj / len(f); r.use_collapse_triangulate = True
    e = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); e.calc_loop_triangles()
    p = np.empty(len(e.vertices) * 3); e.vertices.foreach_get('co', p); q = np.empty(len(e.loop_triangles) * 3, np.int32); e.loop_triangles.foreach_get('vertices', q)
    T.append(q.reshape(-1, 3) + sum(map(len, V))); V.append(p.reshape(-1, 3)); print(len(V[-1]), len(T[-1]))
V, T = np.vstack(V), np.vstack(T)
# Vrstni red točk po dolžini superge in trikotnikov po točkah: razlike so majhne, datoteka se bolje stisne.
red = np.argsort(np.round(V[:, 0], 2) * 100 + V[:, 1], kind='stable'); obrat = np.empty_like(red); obrat[red] = np.arange(len(red)); V = V[red]; T = obrat[T]
prva = T.argmin(1); T = np.stack([T[np.arange(len(T)), (prva + i) % 3] for i in range(3)], 1); T = T[np.argsort(T[:, 0], kind='stable')]
celo = np.round(V / .25 * 32767).astype(np.int64)
razlika = lambda a: np.diff(a, prepend=0)
glava['mreza'] = [len(V), len(T)]
vsebina = json.dumps(glava, separators=(',', ':')).encode(); vsebina += b' ' * (-len(vsebina) % 4)
zapolni = lambda b: b + b'\0' * (-len(b) % 4)
staro = surovo[4 + d:4 + d + (mesto - 4 - d)] + zapolni(surovo[mesto:mesto + glava['senca'][0] * glava['senca'][1]])
novo = struct.pack('<I', len(vsebina)) + vsebina + staro + zapolni(np.concatenate([razlika(celo[:, i]) for i in range(3)]).astype('<i2').tobytes()) + razlika(T.ravel()).astype('<i4').tobytes()
open(sys.argv[2], 'wb').write(gzip.compress(novo, 9, mtime=0)); print(len(V), len(T), len(gzip.compress(novo, 9)))
