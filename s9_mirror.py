#!/usr/bin/env python3
"""Espelha e controla a tela de um Android (ex.: Galaxy S9) via ADB/USB.

Requisitos: Python 3.8+, Pillow (pip install pillow) e o adb no PATH.
Funcoes: espelhar tela, clicar/arrastar com o mouse, botoes Voltar/Home/Recentes,
power, volume, screenshot e abrir o scrcpy (se instalado) para fluidez maxima.
"""
import io
import shutil
import subprocess
import threading
import time
import tkinter as tk
from datetime import datetime
from tkinter import messagebox, ttk

from PIL import Image, ImageTk

ADB = shutil.which("adb") or "adb"
MAX_H = 760  # altura maxima da janela de espelho


def adb(*args, serial=None, timeout=10, binary=False):
    cmd = [ADB] + (["-s", serial] if serial else []) + list(args)
    r = subprocess.run(cmd, capture_output=True, timeout=timeout)
    out = r.stdout if binary else r.stdout.decode(errors="ignore")
    return out


def list_devices():
    try:
        out = adb("devices")
    except Exception:
        return None  # adb nao encontrado
    devs = []
    for line in out.splitlines()[1:]:
        parts = line.split()
        if len(parts) >= 2:
            devs.append((parts[0], parts[1]))
    return devs


class App(tk.Tk):
    def __init__(self):
        super().__init__()
        self.title("Espelho Android (ADB)")
        self.serial = None
        self.running = False
        self.img_size = (1080, 2220)  # tamanho real do aparelho
        self.scale = 1.0
        self.press = None
        self.last_img = None
        self.photo = None

        top = ttk.Frame(self, padding=6)
        top.pack(fill="x")
        self.combo = ttk.Combobox(top, state="readonly", width=28)
        self.combo.pack(side="left")
        ttk.Button(top, text="Atualizar", command=self.refresh).pack(side="left", padx=4)
        self.btn_start = ttk.Button(top, text="Iniciar", command=self.toggle)
        self.btn_start.pack(side="left")
        ttk.Button(top, text="scrcpy", command=self.open_scrcpy).pack(side="left", padx=4)

        self.canvas = tk.Canvas(self, width=360, height=700, bg="black", highlightthickness=0)
        self.canvas.pack()
        self.canvas.bind("<ButtonPress-1>", self.on_press)
        self.canvas.bind("<ButtonRelease-1>", self.on_release)

        bar = ttk.Frame(self, padding=6)
        bar.pack(fill="x")
        for text, cmd in [
            ("◀ Voltar", lambda: self.key(4)),
            ("● Home", lambda: self.key(3)),
            ("▣ Recentes", lambda: self.key(187)),
            ("⏻", lambda: self.key(26)),
            ("Vol+", lambda: self.key(24)),
            ("Vol-", lambda: self.key(25)),
            ("📷", self.screenshot),
        ]:
            ttk.Button(bar, text=text, command=cmd, width=9 if len(text) > 3 else 5).pack(
                side="left", expand=True, fill="x", padx=1)

        self.status = ttk.Label(self, text="Conecte o aparelho e clique em Atualizar.", anchor="w")
        self.status.pack(fill="x", padx=6, pady=(0, 6))

        self.protocol("WM_DELETE_WINDOW", self.on_close)
        self.refresh()

    # ---------- dispositivos ----------
    def refresh(self):
        devs = list_devices()
        if devs is None:
            messagebox.showerror("ADB", "adb nao encontrado. Instale o Android platform-tools "
                                        "e coloque no PATH.")
            return
        items = [f"{s} ({st})" for s, st in devs]
        self.combo["values"] = items
        if items:
            self.combo.current(0)
            ok = [s for s, st in devs if st == "device"]
            if not ok:
                self.set_status("Aparelho nao autorizado: aceite o pop-up de depuracao USB no celular.")
            else:
                self.set_status(f"{len(ok)} aparelho(s) pronto(s).")
        else:
            self.combo.set("")
            self.set_status("Nenhum aparelho. Ative Depuracao USB e conecte o cabo.")

    def selected(self):
        v = self.combo.get()
        return v.split()[0] if v else None

    # ---------- espelhamento ----------
    def toggle(self):
        if self.running:
            self.running = False
            self.btn_start.config(text="Iniciar")
            return
        self.serial = self.selected()
        if not self.serial:
            messagebox.showwarning("Aviso", "Selecione um aparelho.")
            return
        self.running = True
        self.btn_start.config(text="Parar")
        threading.Thread(target=self.loop, daemon=True).start()

    def loop(self):
        while self.running:
            t0 = time.time()
            try:
                png = adb("exec-out", "screencap", "-p", serial=self.serial, binary=True)
                img = Image.open(io.BytesIO(png))
                img.load()
                self.last_img = img
                self.after(0, self.show, img)
                fps = 1 / max(time.time() - t0, 0.001)
                self.after(0, self.set_status, f"{self.serial} - {fps:.1f} fps")
            except Exception as e:
                self.after(0, self.set_status, f"Erro: {e}")
                time.sleep(1)

    def show(self, img):
        self.img_size = img.size
        self.scale = min(MAX_H / img.height, 1.0)
        w, h = int(img.width * self.scale), int(img.height * self.scale)
        self.photo = ImageTk.PhotoImage(img.resize((w, h), Image.BILINEAR))
        self.canvas.config(width=w, height=h)
        self.canvas.delete("all")
        self.canvas.create_image(0, 0, anchor="nw", image=self.photo)

    # ---------- controle ----------
    def real(self, x, y):
        return int(x / self.scale), int(y / self.scale)

    def on_press(self, e):
        self.press = (e.x, e.y, time.time())

    def on_release(self, e):
        if not (self.press and self.serial):
            return
        x0, y0, t0 = self.press
        self.press = None
        rx0, ry0 = self.real(x0, y0)
        rx1, ry1 = self.real(e.x, e.y)
        if abs(e.x - x0) < 8 and abs(e.y - y0) < 8:
            self.run("input", "tap", str(rx0), str(ry0))
        else:
            dur = max(int((time.time() - t0) * 1000), 100)
            self.run("input", "swipe", str(rx0), str(ry0), str(rx1), str(ry1), str(dur))

    def key(self, code):
        if self.serial or self.selected():
            self.serial = self.serial or self.selected()
            self.run("input", "keyevent", str(code))

    def run(self, *args):
        threading.Thread(target=lambda: adb("shell", *args, serial=self.serial),
                         daemon=True).start()

    def screenshot(self):
        if self.last_img is None:
            return
        name = datetime.now().strftime("screenshot_%Y%m%d_%H%M%S.png")
        self.last_img.save(name)
        self.set_status(f"Salvo: {name}")

    def open_scrcpy(self):
        exe = shutil.which("scrcpy")
        if not exe:
            messagebox.showinfo("scrcpy", "scrcpy nao encontrado. Instale em "
                                          "github.com/Genymobile/scrcpy para espelhamento fluido.")
            return
        s = self.selected()
        subprocess.Popen([exe] + (["-s", s] if s else []))

    def set_status(self, text):
        self.status.config(text=text)

    def on_close(self):
        self.running = False
        self.destroy()


if __name__ == "__main__":
    App().mainloop()
