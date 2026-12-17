"""Reúne solo el paquete sin firma y los archivos públicos de la ficha."""
import argparse
import hashlib
from pathlib import Path
from struct import unpack
from zipfile import ZipFile
from xml.etree import ElementTree

parser = argparse.ArgumentParser()
parser.add_argument("build", type=Path, help="Carpeta de salida de android/build.sh")
parser.add_argument("capturas", type=Path, help="Ocho PNG de la prueba de Android")
parser.add_argument("destino", type=Path, help="Carpeta nueva para la descarga")
args = parser.parse_args()
android = Path(__file__).resolve().parent
repo = android.parent
store = repo / "tienda/google-play"
bundle = args.build / "EcuaTrivia593-sin-firma.aab"


def check(ok, text):
    if not ok:
        raise ValueError(text)


manifest = ElementTree.parse(android / "AndroidManifest.xml").getroot()
version = manifest.attrib["{http://schemas.android.com/apk/res/android}versionName"]
check(version in (store / "EMPIEZA-AQUI.html").read_text() and
      version in (android / "ficha.txt").read_text(), "Actualiza la guía y la ficha")
with ZipFile(bundle) as z:
    check(z.testzip() is None, "AAB dañado")
    check(not any(p.upper().endswith((".RSA", ".DSA", ".EC")) for p in z.namelist()),
          "Se requiere un AAB sin firma")
    prefix = "base/assets/game/"
    files = [p for p in z.namelist() if p.startswith(prefix) and not p.endswith("/")]
    check(prefix + "soporte.html" in files, "Falta la ayuda local")
    for name in files:
        source = (repo / name[len(prefix):]).resolve()
        check(repo in source.parents and source.read_bytes() == z.read(name),
              "El AAB no coincide con el proyecto en " + name)

files = {
    bundle.name: bundle,
    "validacion.txt": args.build / "validacion.txt",
    "ficha/ficha.txt": android / "ficha.txt",
    "ficha/icono.png": repo / "assets/condor-512.png",
    "ficha/portada.png": store / "portada.png",
}
for name in ["LEEME.txt", "firmar.cmd", "firmar.sh"]:
    files[name] = android / name
for name in ["EMPIEZA-AQUI.html", "declaraciones.txt", "pruebas.txt"]:
    files[name] = store / name
for n in range(1, 9):
    matches = list(args.capturas.rglob(f"0{n}-*.png"))
    check(len(matches) == 1, f"Se requiere una captura 0{n}")
    files["ficha/" + matches[0].name] = matches[0]

args.destino.mkdir(parents=True, exist_ok=False)
(args.destino / "ficha").mkdir()
hashes = []
for name, path in sorted(files.items()):
    data = path.read_bytes()
    if name.endswith(".png"):
        size = {"ficha/portada.png": (1024, 500), "ficha/icono.png": (512, 512)}.get(name, (1080, 1920))
        check(data.startswith(b"\x89PNG\r\n\x1a\n") and unpack(">II", data[16:24]) == size, name)
    if name in ("firmar.cmd", "LEEME.txt"):
        data = data.replace(b"\r\n", b"\n").replace(b"\n", b"\r\n")
    (args.destino / name).write_bytes(data)
    hashes.append(hashlib.sha256(data).hexdigest() + "  " + name + "\n")
(args.destino / "SHA256.txt").write_text("".join(hashes))
print("Paquete sin firma preparado en", args.destino)
