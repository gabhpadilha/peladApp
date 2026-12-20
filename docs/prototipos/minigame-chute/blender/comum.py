"""Ajudas comuns dos scripts da madrugada: GPU, camera, luz, tira de quadros e video (so com o bpy, sem instalar nada)."""
import bpy, os
import numpy as np
from mathutils import Vector

def gpu(sc, amostras=32):
    sc.render.engine = 'CYCLES'; cy = sc.cycles; cy.samples = amostras; cy.use_denoising = True; cy.max_bounces = 5
    sc.render.use_persistent_data = True; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    pf = bpy.context.preferences.addons['cycles'].preferences
    for k in ('OPTIX', 'CUDA'):
        try: pf.compute_device_type = k
        except TypeError: continue
        pf.get_devices(); ds = [d for d in pf.devices if d.type == k]
        if ds:
            for d in pf.devices: d.use = d.type == k
            cy.device = 'GPU'
            try: cy.denoiser = 'OPTIX' if k == 'OPTIX' else 'OPENIMAGEDENOISE'
            except TypeError: pass
            print('GPU', k, flush=True); return
    print('sem GPU', flush=True)

def camera(de, para, lente):
    c = bpy.data.objects.new('cam', bpy.data.cameras.new('cam')); bpy.context.scene.collection.objects.link(c)
    c.location = de; c.rotation_euler = (Vector(para) - Vector(de)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = lente; return c

def material(nome, cor, rug, metal=0.0):
    m = bpy.data.materials.new(nome); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*cor, 1); b.inputs['Roughness'].default_value = rug; b.inputs['Metallic'].default_value = metal; return m

def luz_area(de, para, watts, tam):
    l = bpy.data.lights.new('luz', 'AREA'); l.energy = watts; l.size = tam; o = bpy.data.objects.new('luz', l)
    bpy.context.scene.collection.objects.link(o); o.location = de; o.rotation_euler = (Vector(para) - Vector(de)).to_track_quat('-Z', 'Y').to_euler(); return o

def le(arq):
    im = bpy.data.images.load(arq, check_existing=False); w, h = im.size; a = np.empty(w * h * 4, np.float32); im.pixels.foreach_get(a)
    bpy.data.images.remove(im); return a.reshape(h, w, 4)

def grava(a, arq, qualidade=80, formato='WEBP'):
    """a: altura x largura x 4 (linha 0 embaixo, como no Blender), ja no espaco de cor do arquivo."""
    h, w = a.shape[:2]; im = bpy.data.images.new('saida', w, h, alpha=False); im.colorspace_settings.name = 'sRGB'
    im.pixels.foreach_set(np.ascontiguousarray(a, np.float32).ravel()); im.file_format = formato; im.filepath_raw = os.path.abspath(arq)
    im.save(quality=qualidade); bpy.data.images.remove(im); print('gravou', arq, os.path.getsize(arq) // 1024, 'KB', flush=True)

def tira(linhas, arq, vao=6, qualidade=78):
    """Junta os quadros (lista de linhas, cada uma com caminhos de PNG) numa tira so. Baixa a qualidade ate caber em 300 KB."""
    ims = [[le(p) for p in l] for l in linhas]; h, w = ims[0][0].shape[:2]; nl, nc = len(ims), max(len(l) for l in ims)
    f = np.ones((nl * h + (nl - 1) * vao, nc * w + (nc - 1) * vao, 4), np.float32); f[..., :3] = .06
    for j, l in enumerate(ims):
        for i, a in enumerate(l): y = (nl - 1 - j) * (h + vao); x = i * (w + vao); f[y:y + h, x:x + w] = a
    while True:
        grava(f, arq, qualidade)
        if os.path.getsize(arq) < 300 * 1024 or qualidade < 30: break
        qualidade -= 10

def video(pasta, arq, n, fps=30):
    sc = bpy.data.scenes.new('video'); se = sc.sequence_editor_create(); fs = sorted(os.listdir(pasta))[:n]
    colecao = se.strips if hasattr(se, 'strips') else se.sequences
    s = colecao.new_image('q', os.path.join(pasta, fs[0]), 1, 1)
    for f in fs[1:]: s.elements.append(f)
    im = bpy.data.images.load(os.path.join(pasta, fs[0])); sc.render.resolution_x, sc.render.resolution_y = im.size
    sc.render.fps = fps; sc.frame_start, sc.frame_end = 1, len(fs); sc.view_settings.view_transform = 'Standard'
    im_s = sc.render.image_settings
    if hasattr(im_s, 'media_type'): im_s.media_type = 'VIDEO'
    im_s.file_format = 'FFMPEG'; sc.render.ffmpeg.format = 'MPEG4'; sc.render.ffmpeg.codec = 'H264'; sc.render.ffmpeg.constant_rate_factor = 'HIGH'
    sc.render.filepath = os.path.abspath(arq); bpy.ops.render.render(animation=True, scene=sc.name); print('gravou', arq, flush=True)
