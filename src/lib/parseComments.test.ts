import { describe, expect, it } from 'vitest'
import { parseComments } from './parseComments'

const REAL = `lilagianelloni
@alilandaburu
2 d
1 Me gusta
Responder
monicayedro
@ceci.flores78
2 d
2 Me gusta
Responder
monicayedro
@araceli1880_
2 d
1 Me gusta
Responder
Ver respuestas (1)
susanarinesi
@pablo.saavedra_
2 d
1 Me gusta
Responder
pozzoefranco
@mericiagiuliana
1 d
1 Me gusta
Responder
brigthblooms
@el_agricolero
1 d
1 Me gusta
Responder
`

describe('parseComments - formato copiado de Instagram', () => {
  it('lee la muestra real', () => {
    const { comments, format } = parseComments(REAL)
    expect(format).toBe('instagram')
    expect(comments).toHaveLength(6)
    expect(comments[0]).toEqual({ user: 'lilagianelloni', text: '@alilandaburu' })
    expect(comments[2]).toEqual({ user: 'monicayedro', text: '@araceli1880_' })
    expect(comments[5]).toEqual({ user: 'brigthblooms', text: '@el_agricolero' })
  })

  it('descarta "Ver respuestas (n)" sin romper el comentario siguiente', () => {
    const { comments } = parseComments(REAL)
    expect(comments[3].user).toBe('susanarinesi')
  })

  it('soporta comentarios multilínea', () => {
    const raw = `ana\nQué lindo sorteo\n@amiga1 @amiga2\n3 sem\n12 Me gusta\nResponder`
    expect(parseComments(raw).comments).toEqual([
      { user: 'ana', text: 'Qué lindo sorteo\n@amiga1 @amiga2' },
    ])
  })

  it('soporta "Me gustaResponder" pegado y "Ver traducción"', () => {
    const raw = `ana\n@amiga\nVer traducción\n5 min\n1 Me gustaResponder`
    expect(parseComments(raw).comments).toEqual([{ user: 'ana', text: '@amiga' }])
  })

  it('soporta CRLF y líneas en blanco', () => {
    const raw = `ana\r\n\r\n@amiga\r\n1 h\r\nResponder\r\n`
    expect(parseComments(raw).comments).toEqual([{ user: 'ana', text: '@amiga' }])
  })

  it('ignora ruido suelto después del último comentario', () => {
    const raw = `ana\n@amiga\n1 d\nResponder\nVer respuestas (2)\nOcultar respuestas`
    expect(parseComments(raw).comments).toHaveLength(1)
  })
})

describe('parseComments - formato simple', () => {
  it('usuario: comentario', () => {
    const { comments, format } = parseComments('ana: @bruno participo\n@Carla: hola @ana')
    expect(format).toBe('simple')
    expect(comments).toEqual([
      { user: 'ana', text: '@bruno participo' },
      { user: 'Carla', text: 'hola @ana' },
    ])
  })

  it('usuario<TAB>comentario', () => {
    const { comments } = parseComments('ana\t@bruno')
    expect(comments).toEqual([{ user: 'ana', text: '@bruno' }])
  })

  it('línea sin usuario continúa el comentario anterior', () => {
    const { comments } = parseComments('ana: hola\n@bruno @carla')
    expect(comments).toEqual([{ user: 'ana', text: 'hola\n@bruno @carla' }])
  })
})

describe('parseComments - casos vacíos', () => {
  it('texto vacío', () => {
    expect(parseComments('  \n ')).toEqual({ comments: [], format: 'empty' })
  })
})
