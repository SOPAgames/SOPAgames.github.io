// Arma un archivo MP4 con los cuadros H.264 que entrega el teléfono. Un MP4 son cajas adentro de cajas: cada una, su largo y su nombre.
// El índice (moov) va antes que los cuadros, para que un chat pueda mostrarlo sin bajarlo entero.
const u32 = n => [n >>> 24 & 255, n >>> 16 & 255, n >>> 8 & 255, n & 255], u16 = n => [n >>> 8 & 255, n & 255], txt = s => [...s].map(c => c.charCodeAt(0)), cero = n => Array(n).fill(0);
const caja = (nombre, ...partes) => { const c = partes.flat(); return [...u32(c.length + 8), ...txt(nombre), ...c]; }, MATRIZ = [65536, 0, 0, 0, 65536, 0, 0, 0, 1073741824].flatMap(u32);
export function mp4({ w, h, fps, avcC, cuadros }) { // cuadros: [{ datos: Uint8Array, clave }]
  const n = cuadros.length, E = 600, paso = Math.round(E / fps), dura = n * paso, ftyp = caja('ftyp', txt('isom'), u32(512), txt('isomiso2avc1mp41'));
  const moov = donde => caja('moov', caja('mvhd', u32(0), u32(0), u32(0), u32(E), u32(dura), u32(65536), u16(256), cero(10), MATRIZ, cero(24), u32(2)),
    caja('trak', caja('tkhd', u32(3), u32(0), u32(0), u32(1), u32(0), u32(dura), cero(8), u16(0), u16(0), u16(0), u16(0), MATRIZ, u32(w * 65536), u32(h * 65536)),
      caja('mdia', caja('mdhd', u32(0), u32(0), u32(0), u32(E), u32(dura), u16(0x55c4), u16(0)), caja('hdlr', u32(0), u32(0), txt('vide'), cero(12), txt('VideoHandler'), [0]),
        caja('minf', caja('vmhd', u32(1), cero(8)), caja('dinf', caja('dref', u32(0), u32(1), caja('url ', u32(1)))), caja('stbl',
          caja('stsd', u32(0), u32(1), caja('avc1', cero(6), u16(1), cero(16), u16(w), u16(h), u32(0x480000), u32(0x480000), u32(0), u16(1), cero(32), u16(24), u16(65535), caja('avcC', [...avcC]))),
          caja('stts', u32(0), u32(1), u32(n), u32(paso)), caja('stss', u32(0), u32(cuadros.filter(c => c.clave).length), cuadros.flatMap((c, i) => c.clave ? u32(i + 1) : [])), caja('stsc', u32(0), u32(1), u32(1), u32(n), u32(1)),
          caja('stsz', u32(0), u32(0), u32(n), cuadros.flatMap(c => u32(c.datos.length))), caja('stco', u32(0), u32(1), u32(donde)))))));
  const antes = ftyp.length + moov(0).length + 8, total = cuadros.reduce((s, c) => s + c.datos.length, 0); return [new Uint8Array([...ftyp, ...moov(antes), ...u32(total + 8), ...txt('mdat')]), ...cuadros.map(c => c.datos)];
}
