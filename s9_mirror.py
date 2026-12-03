#!/usr/bin/env python3
"""Janela pequena com 2 botoes: Detectar Aparelho e Espelhar tela (ADB/USB).

Requisitos: Python 3.8+, Pillow (pip install pillow) e adb no PATH.
Se o scrcpy estiver instalado, ele e usado para espelhar (mais fluido);
senao, usa um espelho embutido (clique = toque, arrastar = deslize).
"""
import io
import shutil
import subprocess
import threading
import time
import tkinter as tk
from tkinter import ttk

from PIL import Image, ImageTk

ADB = shutil.which("adb") or "adb"
MAX_H = 760


def adb(*args, serial=None, binary=False):
    cmd = [ADB] + (["-s", serial] if serial else []) + list(args)
    r = subprocess.run(cmd, capture_output=True, timeout=10)
    return r.stdout if binary else r.stdout.decode(errors="ignore")


class Mirror(tk.Toplevel):
    def __init__(self, master, serial):
        super().__init__(master)
        self.title("Tela do aparelho")
        self.serial, self.running, self.scale, self.press = serial, True, 1.0, None
        self.canvas = tk.Canvas(self, width=360, height=700, bg="black", highlightthickness=0)
        self.canvas.pack()
        self.canvas.bind("<ButtonPress-1>", lambda e: setattr(self, "press", (e.x, e.y, time.time())))
        self.canvas.bind("<ButtonRelease-1>", self.on_release)
        self.protocol("WM_DELETE_WINDOW", self.close)
        threading.Thread(target=self.loop, daemon=True).start()

    def loop(self):
        while self.running:
            try:
                png = adb("exec-out", "screencap", "-p", serial=self.serial, binary=True)
                img = Image.open(io.BytesIO(png))
                img.load()
                self.after(0, self.show, img)
            except Exception:
                time.sleep(1)

    def show(self, img):
        if not self.running:
            return
        self.scale = min(MAX_H / img.height, 1.0)
        size = (int(img.width * self.scale), int(img.height * self.scale))
        self.photo = ImageTk.PhotoImage(img.resize(size, Image.BILINEAR))
        self.canvas.config(width=size[0], height=size[1])
        self.canvas.delete("all")
        self.canvas.create_image(0, 0, anchor="nw", image=self.photo)

    def on_release(self, e):
        if not self.press:
            return
        x0, y0, t0 = self.press
        self.press = None
        s = self.scale
        a = [int(x0 / s), int(y0 / s), int(e.x / s), int(e.y / s)]
        if abs(e.x - x0) < 8 and abs(e.y - y0) < 8:
            cmd = ["input", "tap", str(a[0]), str(a[1])]
        else:
            dur = max(int((time.time() - t0) * 1000), 100)
            cmd = ["input", "swipe"] + [str(v) for v in a] + [str(dur)]
        threading.Thread(target=lambda: adb("shell", *cmd, serial=self.serial), daemon=True).start()

    def close(self):
        self.running = False
        self.destroy()


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Android USB")
        self.geometry("240x130")
        self.resizable(False, False)
        self.serial = None
        f = ttk.Frame(self, padding=10)
        f.pack(fill="both", expand=True)
        ttk.Button(f, text="Detectar Aparelho", command=self.detect).pack(fill="x", pady=2)
        self.btn = ttk.Button(f, text="Espelhar tela", command=self.mirror, state="disabled")
        self.btn.pack(fill="x", pady=2)
        self.status = ttk.Label(f, text="Nenhum aparelho detectado.", wraplength=215)
        self.status.pack(fill="x", pady=(6, 0))

    def detect(self):
        try:
            lines = adb("devices").splitlines()[1:]
        except Exception:
            self.status.config(text="adb nao encontrado. Instale o platform-tools.")
            return
        devs = [l.split() for l in lines if len(l.split()) >= 2]
        ok = [d[0] for d in devs if d[1] == "device"]
        if ok:
            self.serial = ok[0]
            model = adb("shell", "getprop", "ro.product.model", serial=self.serial).strip()
            self.status.config(text=f"Detectado: {model or self.serial}")
            self.btn.config(state="normal")
        elif devs:
            self.status.config(text="Aceite o pop-up de depuracao USB no celular.")
            self.btn.config(state="disabled")
        else:
            self.status.config(text="Nenhum aparelho. Ative a Depuracao USB e conecte o cabo.")
            self.btn.config(state="disabled")

    def mirror(self):
        scrcpy = shutil.which("scrcpy")
        if scrcpy:
            subprocess.Popen([scrcpy, "-s", self.serial])
        else:
            Mirror(self, self.serial)


if __name__ == "__main__":
    App().mainloop()
