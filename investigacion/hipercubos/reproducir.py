"""Reproducir el censo de whyNot sin escribir sobre la evidencia original."""
from pathlib import Path
from subprocess import run
from tempfile import TemporaryDirectory
import sys

HERE = Path(__file__).resolve().parent
REPO = HERE.parents[1]
SRC = HERE / "reproduccion"


def check(name, text):
    expected = (SRC / name).read_text(encoding="utf-8").splitlines()
    if sorted(text.splitlines()) != sorted(expected):
        raise ValueError(f"Hay diferencias en {name}. Revisar origen, pasos y recuentos.")
    print(f"Coincide {name} ({len(expected)} líneas).", flush=True)


def rerun(tmp):
    def execute(*args):
        print("Ejecutando", Path(args[0]).name, *(str(p) for p in args[1:]), flush=True)
        result = run(args, cwd=tmp, text=True, encoding="utf-8",
                     capture_output=True)
        if result.returncode:
            sys.stderr.write(result.stdout + result.stderr)
            result.check_returncode()
        return result

    def census(name, *args, zlib=False):
        binary = tmp / name
        execute("c++", "-std=c++17", "-O3", SRC / (name + ".cpp"),
                *(["-lz"] if zlib else []), "-o", binary)
        return execute(binary, *args)

    execute(sys.executable, SRC / "seis.py", "--csv", tmp / "seis.csv")
    check("seis.csv", (tmp / "seis.csv").read_text(encoding="utf-8"))
    catalog = REPO / "data" / "primes_9d_halfgaps.bin.gz"
    check("resultados.txt", census("buscar16", catalog, zlib=True).stdout)
    near = census("casi", zlib=True).stdout.splitlines()
    check("13-a-16.csv", "\n".join(near[1:]))
    summaries = []
    for name in ("diez", "mixtos"):
        result = census(name)
        check(name + ".txt", result.stdout)
        summaries.append(result.stderr.splitlines()[-1])
    check("conteos-10.txt", "\n".join(summaries))
    python_log = execute(sys.executable, SRC / "comprobar.py").stdout
    node_log = execute("node", SRC / "contrastar.mjs", REPO / "gematria.js").stdout
    check("verificacion.txt", python_log + node_log)
    print("Coinciden los censos y los controles de las listas archivadas.")


if __name__ == "__main__":
    if not __debug__:
        raise SystemExit("Ejecutá sin -O ni PYTHONOPTIMIZE.")
    with TemporaryDirectory(prefix="whynot-censo-") as work:
        rerun(Path(work))
