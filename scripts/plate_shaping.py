"""Shared OpenType shaping for the portable plate label builders."""
import ctypes as C
import ctypes.util
from io import BytesIO
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen


def number(n):
    return f'{n:.4f}'.rstrip('0').rstrip('.') if n else '0'

class Info(C.Structure):
    _fields_=[('codepoint',C.c_uint32),('mask',C.c_uint32),('cluster',C.c_uint32),('var1',C.c_uint32),('var2',C.c_uint32)]
class Position(C.Structure):
    _fields_=[('x_advance',C.c_int32),('y_advance',C.c_int32),('x_offset',C.c_int32),('y_offset',C.c_int32),('var',C.c_uint32)]
class HarfBuzz:
    def __init__(self,font):
        library=ctypes.util.find_library('harfbuzz')
        if not library: raise RuntimeError('Install libharfbuzz: joined text must not fall back to unshaped letters')
        self.hb=C.CDLL(library)
        signatures={
          'hb_blob_create':([C.c_void_p,C.c_uint,C.c_int,C.c_void_p,C.c_void_p],C.c_void_p),
          'hb_face_create':([C.c_void_p,C.c_uint],C.c_void_p),'hb_font_create':([C.c_void_p],C.c_void_p),
          'hb_ot_font_set_funcs':([C.c_void_p],None),'hb_font_set_scale':([C.c_void_p,C.c_int,C.c_int],None),
          'hb_buffer_create':([],C.c_void_p),'hb_buffer_add_utf8':([C.c_void_p,C.c_char_p,C.c_int,C.c_uint,C.c_int],None),
          'hb_buffer_guess_segment_properties':([C.c_void_p],None),'hb_buffer_set_direction':([C.c_void_p,C.c_int],None),
          'hb_language_from_string':([C.c_char_p,C.c_int],C.c_void_p),'hb_buffer_set_language':([C.c_void_p,C.c_void_p],None),
          'hb_shape':([C.c_void_p,C.c_void_p,C.c_void_p,C.c_uint],None),
          'hb_buffer_get_glyph_infos':([C.c_void_p,C.POINTER(C.c_uint)],C.POINTER(Info)),
          'hb_buffer_get_glyph_positions':([C.c_void_p,C.POINTER(C.c_uint)],C.POINTER(Position)),
          'hb_buffer_destroy':([C.c_void_p],None),'hb_font_destroy':([C.c_void_p],None),
          'hb_face_destroy':([C.c_void_p],None),'hb_blob_destroy':([C.c_void_p],None),
          'hb_version_string':([],C.c_char_p),
        }
        for name,(args,result) in signatures.items():
            f=getattr(self.hb,name);f.argtypes=args;f.restype=result
        stream=BytesIO();font.save(stream);self.data=C.create_string_buffer(stream.getvalue())
        self.blob=self.hb.hb_blob_create(self.data,len(stream.getvalue()),0,None,None)
        self.face=self.hb.hb_face_create(self.blob,0);self.font=self.hb.hb_font_create(self.face)
        self.hb.hb_ot_font_set_funcs(self.font);self.hb.hb_font_set_scale(self.font,font['head'].unitsPerEm,font['head'].unitsPerEm)
        self.gs=font.getGlyphSet();self.order=font.getGlyphOrder()
    def shape(self,text,language='fa',rtl=True):
        b=self.hb.hb_buffer_create();raw=text.encode('utf8');self.hb.hb_buffer_add_utf8(b,raw,len(raw),0,len(raw))
        self.hb.hb_buffer_guess_segment_properties(b);self.hb.hb_buffer_set_direction(b,5 if rtl else 4)
        self.hb.hb_buffer_set_language(b,self.hb.hb_language_from_string(language.encode('ascii'),-1))
        self.hb.hb_shape(self.font,b,None,0)
        length=C.c_uint();infos=self.hb.hb_buffer_get_glyph_infos(b,C.byref(length));pos=self.hb.hb_buffer_get_glyph_positions(b,C.byref(length))
        pen=SVGPathPen(self.gs,ntos=number);x=y=0;records=[]
        for i in range(length.value):
            p=pos[i];gid=infos[i].codepoint
            if gid==0: raise RuntimeError(f'Missing shaped glyph in {text!r}')
            self.gs[self.order[gid]].draw(TransformPen(pen,(1,0,0,-1,x+p.x_offset,-y-p.y_offset)))
            records.append(dict(glyphId=gid,cluster=infos[i].cluster,xAdvance=p.x_advance,xOffset=p.x_offset,yOffset=p.y_offset))
            x+=p.x_advance;y+=p.y_advance
        self.hb.hb_buffer_destroy(b)
        return pen.getCommands(),x,records
    def close(self):
        for kind in ['font','face','blob']: getattr(self.hb,'hb_'+kind+'_destroy')(getattr(self,kind))
