# Migración de imágenes a R2

## Regla de cierre por negocio

1. Inventariar el perfil publicado: logo, portada, galería y otras imágenes visibles.
2. Cruzar el menú de GitHub con el catálogo aprobado de Supabase; contar referencias y archivos distintos, incluyendo las imágenes heredadas que sigan visibles.
3. Copiar a R2 sin recodificar, conservar claves y originales, verificar tipo y contenido byte a byte.
4. Verificar las URLs públicas del CDN. Activar solo claves comprobadas en fotos-r2-comida.js, con el original como respaldo si falla la carga.
5. Probar perfil, menú exclusivo, fotos ampliadas y carrito (sin enviar pedidos reales), sin modificar precios ni pedidos.
6. Confirmar que se desplegó la versión pública. Informar por negocio lo terminado, lo que no aplica y todo pendiente real. No borrar fuentes originales durante la migración.

## Lote del 17 de diciembre de 2026

| Negocio | Logo | Portada | Galería | Fotos de menú (archivos distintos, excluyendo duplicados del perfil) | Archivos distintos totales |
|---|---:|---:|---:|---:|---:|
| Forno Mexa | 1 | 1 | 7 | 18 | 27 |
| Crepas Lê Cuchuchê | 1 | 1 | 0 | 6 | 8 |
| Casa Tacubayo | 1 | 1 | 0 | 35 | 37 |
| Aguachiles y Cócteles El Tío Lobo | 1 | 1 | 1 | 28 | 31 |
| Restaurant Tito | 1 | 1 | 0 | 0 (72 productos reutilizan el logo) | 2 |

Forno Mexa y Crepas: perfiles y menús exclusivos comprobados en la web pública y carrito de prueba de Forno sin envío. Casa Tacubayo y Tío Lobo: archivos comprobados byte a byte, 42/42 y 53/53 referencias de imágenes respectivamente en sus perfiles públicos apuntan a R2. Restaurant Tito: logo (reutilizado por el menú) y portada comprobados byte a byte, 74/74 referencias del perfil y 72/72 del menú exclusivo apuntan a R2 en producción. Los cinco menús exclusivos se comprobaron en la web y se probó un producto de cada carrito sin enviar pedidos: Forno $110, Crepas $95, Casa Tacubayo $70, Tío Lobo $40 y Tito $75. Total: 105 archivos distintos de los cinco negocios, 78 copiados en esta sesión. Siguiente lote sugerido: El Micheviche y Kushu Rolls.

## Segundo bloque del 17 de diciembre

| Negocio | Logo | Portada | Galería | Archivos distintos totales |
|---|---:|---:|---:|---:|
| El Micheviche | 1 | 1 | 0 | 20 |

El Micheviche: 20 archivos copiados y comprobados byte a byte desde CDN. Activación verificada en producción: 45/45 referencias del perfil y 43/43 del menú exclusivo apuntan a R2 (20 archivos distintos en el perfil). Carrito comprobado con 1 × Mariscada, $250.00; producto retirado sin enviar pedido real. Negocio cerrado.

| Kushu Rolls | 1 | 1 | 0 | 10 |

Kushu Rolls: 10 archivos ya existentes en R2, comparados byte a byte con los originales y con las URLs públicas del CDN. 29 productos; el logo se reutiliza donde ya era la foto original. Activación verificada en producción: 31/31 referencias del perfil y 29/29 del menú exclusivo apuntan a R2. Carrito probado con 1 × Rollo Doble Cara, $110.00; retirado sin enviar pedido real. Negocio cerrado.

| Restaurante Shangai | 1 | 1 | 0 | 29 |

Restaurante Shangai: 29 archivos distintos verificados byte a byte contra el origen y CDN; 9 copiados, 20 previamente existentes. Inventario público: 92 referencias del perfil (90 del menú más logo y portada). Activación verificada en producción: 92/92 referencias del perfil y 90/90 del menú exclusivo apuntan a R2. El carrito de Mandaditos mostró 1 × Rollitos Primavera — $100.00; retirado sin enviar pedido real. Negocio cerrado.

## Verificación del 18 de diciembre de 2026

El commit `0cc9119bbc33efe8fb605f7c0c7b10e25526e1c2` activó 30 imágenes verificadas con respaldo en Supabase. Se comprobó nuevamente la activación pública y el carrito de estos tres negocios:

| Negocio | Archivos distintos | Referencias perfil R2 | Referencias menú R2 | Carrito probado |
|---|---:|---:|---:|---|
| TacoYuca | 8 | 11/11 | 9/9 | Café, $25.00 |
| Wings Home | 11 | 12/12 | 10/10 | BBQ, $100.00 |
| Hamburguesas GOZAM | 11 | 11/11 | 9/9 | Hamburguesa tradicional, $85.00 |

En los tres casos, logo, portada y fotografías existentes del menú apuntan a R2. No se enviaron pedidos reales; se retiraron los productos de prueba. La verificación original de los archivos corresponde al commit indicado; esta revisión confirma referencias públicas y carrito. Total de comida: 11 de 25 negocios, 194 archivos distintos; quedan 14 pendientes de auditoría/migración completa. Siguiente: Nutrisan.

## Nutrisan — 18 de diciembre de 2026

28 archivos distintos (logo, portada, 26 fotos de productos) comprobados byte a byte contra origen, R2 y CDN: 9 copiados, 19 ya existían. Activación comprobada en producción: 28/28 referencias del perfil y 27/27 referencias del menú exclusivo desde R2. Carrito probado con licuado de fresa de medio litro, retirado sin enviar pedido real. Originales intactos. Negocio cerrado. Total comida: 12 de 25 negocios; 222 archivos distintos contabilizados.

## Frappés Aguilar — 18 de diciembre de 2026

18 archivos distintos del perfil y 21 productos publicados inventariados; 18 copiados y cotejados byte a byte contra origen, R2 y CDN. Activación comprobada en producción: 23/23 referencias del perfil y 22/22 del menú exclusivo desde R2. Carrito probado con Frappé de Nutella ($85.00), retirado sin enviar pedido real. Originales intactos. Negocio cerrado. Total comida: 13 de 25 negocios; 240 archivos distintos contabilizados.

## La Casa del Cofí — 18 de diciembre de 2026

10 archivos distintos (logo, portada, ocho fotos de galería), copiados y cotejados byte a byte contra origen GitHub Pages, R2 y CDN. Los 23 productos reutilizan el logo original. Carrito probado con Chilaquiles con pollo $95.00, retirado sin enviar pedido real. Nueva versión pública comprobada con parámetro de revisión: 33/33 referencias de perfil y 24/24 referencias de menú exclusivo desde R2. Revisión nocturna del 18 de diciembre: expiró la copia anterior en caché; verificados los enlaces habituales sin parámetro de revisión, 33/33 referencias del perfil y 24/24 referencias del menú desde R2. Originales intactos. Negocio cerrado. Total comida: 14 de 25 negocios, 250 archivos distintos contabilizados; 11 pendientes.
