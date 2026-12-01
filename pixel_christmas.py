#!/usr/bin/env python3
"""PIXEL CHRISTMAS — animated ASCII Christmas scene. Python standard library only."""

import os
import random
import shutil
import sys
import time

RESET = "\033[0m"
HIDE = "\033[?25l"
SHOW = "\033[?25h"
CLEAR = "\033[2J\033[H"
COLORS = {
    "white": "\033[97m", "snow": "\033[96m", "dim": "\033[90m",
    "green": "\033[32m", "bright_green": "\033[92m",
    "red": "\033[91m", "gold": "\033[93m", "blue": "\033[94m",
    "cyan": "\033[96m", "pink": "\033[95m", "brown": "\033[33m",
}

def enable_windows_ansi():
    if os.name != "nt":
        return
    try:
        import ctypes
        kernel32 = ctypes.windll.kernel32
        handle = kernel32.GetStdHandle(-11)
        mode = ctypes.c_uint()
        if kernel32.GetConsoleMode(handle, ctypes.byref(mode)):
            kernel32.SetConsoleMode(handle, mode.value | 0x0004)
    except Exception:
        pass

def key_pressed():
    if os.name == "nt":
        import msvcrt
        if msvcrt.kbhit():
            key = msvcrt.getwch()
            if key in ("\x00", "\xe0") and msvcrt.kbhit():
                msvcrt.getwch()
                return ""
            return key.lower()
        return ""
    import select
    import tty
    import termios
    # Unix terminals are switched to cbreak once in main().
    ready, _, _ = select.select([sys.stdin], [], [], 0)
    return sys.stdin.read(1).lower() if ready else ""

def paint(char, color):
    return COLORS.get(color, "") + char + RESET

def make_scene(width, height, tick, snow, lights):
    grid = [[" " for _ in range(width)] for _ in range(height)]
    colors = [["" for _ in range(width)] for _ in range(height)]

    def put(x, y, char, color="white"):
        if 0 <= x < width and 0 <= y < height:
            grid[y][x] = char
            colors[y][x] = color

    def text(x, y, value, color="white"):
        for i, char in enumerate(value):
            put(x + i, y, char, color)

    # Distant winter mountains.
    horizon = max(5, height - 10)
    for x in range(width):
        ridge = int(2 * (1 + __import__("math").sin(x * 0.16)))
        y = horizon - ridge
        put(x, y, "^", "dim")
        if y + 1 < height:
            put(x, y + 1, "/", "blue" if x % 3 else "dim")

    # Moon and stars.
    moon_x, moon_y = width - 10, 3
    for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):
        put(moon_x + dx, moon_y + dy, "o", "gold")
    rng = random.Random(tick // 2)
    for _ in range(max(12, width // 3)):
        x, y = rng.randrange(width), rng.randrange(max(1, horizon - 3))
        put(x, y, "." if tick % 3 else "+", "white" if rng.random() > .5 else "cyan")

    # Christmas tree, sized to the terminal.
    tree_h = min(17, max(9, height - 13))
    center = width // 2
    half_max = min(21, (width - 10) // 2)
    top = max(3, horizon - tree_h - 3)
    put(center, top - 1, "*" if tick % 4 else "*", "gold")
    for row in range(tree_h):
        y = top + row
        half = max(1, int((row + 1) / tree_h * half_max))
        for x in range(center - half, center + half + 1):
            edge = abs(x - center) >= half - 1
            char, color = ("#", "bright_green") if edge else ("*", "green")
            # Curved red garland.
            garland_x = center + int(__import__("math").sin(row * .9) * half * .55)
            if abs(x - garland_x) <= 1 and row > 1:
                char, color = ("~", "red")
            # Twinkling baubles.
            if (row * 7 + x * 3) % 13 == 0 and row > 1:
                char = "o"
                color = ("gold", "red", "cyan", "pink")[(x + tick // 2) % 4] if lights else "dim"
            put(x, y, char, color)

    # Trunk.
    trunk_y = top + tree_h
    for y in range(trunk_y, min(trunk_y + 3, horizon + 2)):
        for x in range(center - 1, center + 2):
            put(x, y, "|", "brown")

    # Presents.
    gift_y = min(height - 5, horizon + 2)
    presents = [(-13, 7, "red"), (-5, 5, "blue"), (3, 7, "gold"), (12, 5, "pink")]
    for offset, size, color in presents:
        x0 = center + offset
        for y in range(gift_y, gift_y + 2):
            for x in range(x0, x0 + size):
                put(x, y, "=" if y == gift_y else "#", color)
        for y in range(gift_y - 1, gift_y + 2):
            put(x0 + size // 2, y, "|", "gold")
        put(x0 + size // 2 - 1, gift_y - 1, "(", "gold")
        put(x0 + size // 2 + 1, gift_y - 1, ")", "gold")

    # Snowfall.
    if snow:
        for i in range(max(20, width // 2)):
            x = (i * 17 + tick * (1 + i % 2)) % width
            y = (i * 11 + tick // 2) % max(1, height - 4)
            if grid[y][x] == " ":
                put(x, y, "." if i % 3 else "*", "snow")

    # Snow floor.
    for x in range(width):
        put(x, height - 3, "_", "white")

    # Header and footer.
    title = " P I X E L   C H R I S T M A S "
    text(max(0, (width - len(title)) // 2), 0, title[:width], "gold")
    subtitle = "A little winter magic, written in Python"
    text(max(0, (width - len(subtitle)) // 2), 1, subtitle[:width], "cyan")
    footer = "SPACE snow  |  L lights  |  R restart  |  Q quit"
    text(max(0, (width - len(footer)) // 2), height - 1, footer[:width], "white")

    return ["".join(paint(grid[y][x], colors[y][x]) if colors[y][x] else grid[y][x]
                    for x in range(width)) for y in range(height)]

def main():
    enable_windows_ansi()
    snow, lights, tick = True, True, 0
    old_terminal = None
    if os.name != "nt":
        import termios
        import tty
        old_terminal = termios.tcgetattr(sys.stdin)
        tty.setcbreak(sys.stdin.fileno())

    sys.stdout.write(HIDE + CLEAR)
    sys.stdout.flush()
    try:
        while True:
            size = shutil.get_terminal_size((90, 30))
            width = max(50, min(size.columns, 120))
            height = max(20, min(size.lines, 42))
            frame = make_scene(width, height, tick, snow, lights)
            sys.stdout.write("\033[H" + "\n".join(frame))
            sys.stdout.flush()

            key = key_pressed()
            if key == "q" or key == "\x1b":
                break
            if key == " ":
                snow = not snow
            elif key == "l":
                lights = not lights
            elif key == "r":
                tick = 0
            tick += 1
            time.sleep(0.09)
    except KeyboardInterrupt:
        pass
    finally:
        sys.stdout.write(RESET + SHOW + "\n")
        sys.stdout.flush()
        if old_terminal is not None:
            import termios
            termios.tcsetattr(sys.stdin, termios.TCSADRAIN, old_terminal)

if __name__ == "__main__":
    main()
