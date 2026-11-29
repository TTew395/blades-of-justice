# Blades of Justice — StarCrafts Platformer

A static HTML5 Canvas platformer inspired by Carbot Animations' April Fools' *StarCrafts* video **"Blades of Justice"** (`https://www.youtube.com/watch?v=wnl1d2doRz4`). Built with zero external dependencies so it runs directly on **GitHub Pages**.

## Controls
- **Move**: `Arrow Keys` or `A` / `D`
- **Jump & Wall-Jump**: `Z`, `Space`, `/`, or `W` / `↑`
- **Psi-Blade Slash (3-hit combo + bullet deflect)**: `X`, `.`, or `J`
- **Dive-Slam (DAir)**: Hold `↓` + `X` while airborne for an AOE shockwave
- **Zealot Charge (Dash)**: `Shift` or `C`
- **Pause / Retry**: `P` / `R`

## Deploying to GitHub Pages
1. Create a new GitHub repository (e.g. `blades-of-justice`).
2. Push the contents of this folder to the `main` branch:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Blades of Justice"
   git branch -M main
   git remote add origin https://github.com/<your-username>/blades-of-justice.git
   git push -u origin main
   ```
3. On GitHub, open **Settings → Pages**:
   - Under **Build and deployment**, set **Source** to **Deploy from a branch**.
   - Select branch `main` and folder `/ (root)`, then click **Save**.
4. Your game will be live at `https://<your-username>.github.io/blades-of-justice/`.
