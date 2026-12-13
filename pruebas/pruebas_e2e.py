"""
Pruebas automatizadas de UniGo (end-to-end) con Playwright.
Uso:  python pruebas/pruebas_e2e.py https://karen-simnek.github.io/unigo/
      (sin URL usa http://localhost:8765/)
Cada prueba recorre un flujo como lo haría una persona y verifica el resultado.
"""
import asyncio, json, sys, time
from playwright.async_api import async_playwright

BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8765/"
CHROME = sys.argv[2] if len(sys.argv) > 2 else None
resultados = []

def registrar(cod, nombre, ok, detalle=""):
    resultados.append({"id": cod, "prueba": nombre, "resultado": "Aprobada" if ok else "Fallida", "detalle": detalle})
    print(("✔" if ok else "✘"), cod, nombre, detalle)

async def entrar(pg, correo="karen.ortegon@upb.edu.co"):
    await pg.goto(BASE + "app.html#/login")
    await pg.evaluate("localStorage.clear()")
    await pg.goto(BASE + "app.html#/login")
    await pg.fill("#correo", correo); await pg.fill("#clave", "Unigo2026")
    await pg.click("#btn-ingresar"); await pg.wait_for_timeout(900)

async def main():
    async with async_playwright() as p:
        opciones = {"args": ["--no-sandbox"]}
        if CHROME: opciones["executable_path"] = CHROME
        br = await p.chromium.launch(**opciones)
        ctx = await br.new_context(viewport={"width": 390, "height": 844})
        pg = await ctx.new_page()
        errores_js = []
        pg.on("pageerror", lambda e: errores_js.append(str(e)))

        # PA-01 correo externo rechazado
        await pg.goto(BASE + "app.html#/login"); await pg.evaluate("localStorage.clear()"); await pg.reload()
        await pg.fill("#correo", "karen@gmail.com"); await pg.fill("#clave", "x"); await pg.click("#btn-ingresar")
        registrar("PA-01", "Rechaza correos que no son @upb.edu.co", await pg.is_visible("#error-correo"))

        # PA-02 ingreso válido
        await entrar(pg)
        registrar("PA-02", "Ingresa con correo institucional y llega al inicio", "Hola," in await pg.inner_text("h1"))

        # PA-03 registro: reglas de contraseña
        await pg.goto(BASE + "app.html#/registro")
        await pg.fill("#r-nombre", "Ana Prueba"); await pg.fill("#r-correo", "ana@upb.edu.co"); await pg.fill("#r-clave", "abc")
        bloqueado = await pg.is_disabled("#btn-crear")
        await pg.fill("#r-clave", "Unigo2026")
        registrar("PA-03", "El registro solo se habilita cuando la contraseña cumple las reglas", bloqueado and not await pg.is_disabled("#btn-crear"))

        # PA-04 filtro nocturno
        await entrar(pg)
        await pg.goto(BASE + "app.html#/rutas"); await pg.click('[data-jornada="Nocturna"]')
        n = await pg.locator("#lista-rutas .route-card").count()
        registrar("PA-04", "El filtro Nocturna muestra solo rutas nocturnas", n == 3, f"{n} rutas")

        # PA-05 búsqueda por parada
        await pg.click('[data-jornada="Todas"]'); await pg.fill("#buscar-ruta", "Floresta")
        n = await pg.locator("#lista-rutas .route-card").count()
        registrar("PA-05", "El buscador encuentra rutas por nombre de parada", n >= 1, f"{n} resultado(s)")

        # PA-06 solicitar cupo con confirmación
        await pg.goto(BASE + "app.html#/viaje/V1"); await pg.click('[data-accion="pedir-cupo"]')
        modal = await pg.is_visible(".sheet")
        await pg.click('[data-accion="confirmar-cupo"]'); await pg.wait_for_timeout(300)
        registrar("PA-06", "Solicitar cupo pide confirmación y muestra «Solicitud enviada»", modal and "Solicitud enviada" in await pg.inner_text("h1"))

        # PA-07 no se puede pedir dos veces el mismo cupo
        await pg.goto(BASE + "app.html#/viaje/V1")
        registrar("PA-07", "No permite enviar dos solicitudes al mismo viaje", await pg.is_disabled('[data-accion="pedir-cupo"]'))

        # PA-08 selector de cupos 1 a 4
        await pg.goto(BASE + "app.html#/publicar")
        for _ in range(6):
            if await pg.is_enabled('[data-paso="1"]'): await pg.click('[data-paso="1"]')
        maximo = await pg.inner_text("#p-cupos")
        for _ in range(6):
            if await pg.is_enabled('[data-paso="-1"]'): await pg.click('[data-paso="-1"]')
        minimo = await pg.inner_text("#p-cupos")
        registrar("PA-08", "El selector de cupos se mantiene entre 1 y 4", maximo == "4" and minimo == "1", f"máx {maximo}, mín {minimo}")

        # PA-09 publicar viaje
        await pg.fill("#p-zona", "Belén – Los Molinos"); await pg.click('#form-publicar button[type=submit]'); await pg.wait_for_timeout(300)
        registrar("PA-09", "El viaje publicado aparece en Mis viajes", "Belén – Los Molinos" in await pg.inner_text("#vista"))

        # PA-10 aceptar solicitud
        await pg.click('[data-respuesta="Aceptada"] >> nth=0'); await pg.wait_for_timeout(200)
        registrar("PA-10", "Aceptar una solicitud cambia su estado a «Aceptada»", await pg.locator(".badge-ok:has-text('Aceptada')").count() == 1)

        # PA-11 publicar alerta
        await pg.goto(BASE + "app.html#/admin"); await pg.fill("#a-mensaje", "Prueba automática de alerta")
        await pg.click('#form-alerta button[type=submit]'); await pg.wait_for_timeout(300)
        registrar("PA-11", "La alerta publicada aparece en el inicio", "Prueba automática de alerta" in await pg.inner_text("#vista"))

        # PA-12 ruta favorita (v1.1)
        await pg.goto(BASE + "app.html#/ruta/N2"); await pg.click('[data-accion="favorita"]'); await pg.goto(BASE + "app.html#/inicio")
        registrar("PA-12", "La ruta marcada con estrella aparece en «Tu próxima salida»", "Ruta N2" in await pg.inner_text(".next-card"))

        # PA-13 modo noche (v1.1)
        await pg.goto(BASE + "app.html#/perfil"); await pg.check("#tema-oscuro")
        tema = await pg.evaluate("document.documentElement.dataset.tema")
        await pg.reload(); tema2 = await pg.evaluate("document.documentElement.dataset.tema")
        registrar("PA-13", "El modo noche se activa y se conserva al recargar", tema == "oscuro" and tema2 == "oscuro")

        # PA-14 cómo llegar (v1.1)
        await pg.goto(BASE + "app.html#/paradas")
        href = await pg.get_attribute(".stop-card a", "href")
        registrar("PA-14", "«Cómo llegar» abre la ruta a pie en Google Maps", href and "google.com/maps/dir" in href and "walking" in href)

        # PA-15 volver sin historial (error corregido en v1.1)
        nueva = await ctx.new_page()
        await nueva.goto(BASE + "app.html#/ruta/R1"); await nueva.click('[data-accion="volver"]'); await nueva.wait_for_timeout(300)
        registrar("PA-15", "«Volver» lleva al inicio si se entró directo a una pantalla", "app.html" in nueva.url and "#/inicio" in nueva.url)

        # PA-16 página del proyecto: enlaces y secciones
        await pg.goto(BASE + "index.html")
        ok = all([await pg.locator(f"#{s}").count() == 1 for s in ["problema", "solucion", "como-funciona", "video", "proyecto", "avances"]])
        figma = await pg.get_attribute("#link-figma", "href")
        registrar("PA-16", "La página del proyecto tiene todas sus secciones y el enlace a Figma", ok and "figma.com" in figma)

        registrar("PA-17", "Sin errores de JavaScript durante las pruebas", not errores_js, "; ".join(errores_js)[:120])
        await br.close()

asyncio.run(main())
aprobadas = sum(r["resultado"] == "Aprobada" for r in resultados)
print(f"\n{aprobadas} de {len(resultados)} pruebas aprobadas")
with open("resultados_pruebas.json", "w", encoding="utf-8") as f:
    json.dump({"fecha": time.strftime("%Y-%m-%d %H:%M"), "base": BASE, "resultados": resultados}, f, ensure_ascii=False, indent=2)
