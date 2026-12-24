#!/usr/bin/env python3
"""Write the header, the language menu and the footer into every page.

They exist once, here. Every page holds them between two comments,
<!-- layout:header --> and <!-- layout:footer -->, and this script fills those
places. The site stays plain files: the result is committed, and nothing runs
when it is published. The styles are in site.css and the menu's script in site.js.

    python3 layout.py            # after a change here, or after adding a page
    python3 layout.py --check    # change nothing, fail if a page is out of date

It also writes worker/layout.js, which the session page (/session/<code>) uses.
"""

import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
LANGUAGES = {"en": "English", "it": "Italiano", "es": "Español", "fr": "Français"}
HOMES = {"en": "/", "it": "/it", "es": "/es", "fr": "/fr"}
APP_STORE = "https://apps.apple.com/app/apple-store/id6760190939?pt=128627634&amp;ct=website&amp;mt=8"

WORDS = {
    "en": {
        "home": "StrideBuddy home",
        "language": "Language",
        "download": ("Download", "Download StrideBuddy on the App Store"),
        "footer": "Footer navigation",
        "links": [
            ("/tools", "Track tools"),
            ("/faq", "FAQ"),
            ("/support", "Support"),
            ("/terms", "Terms"),
            ("/privacy", "Privacy"),
            ("/health-data", "Consumer health data privacy policy"),
        ],
        "copyright": "© 2026 StrideBuddy. Track and field training, all in one place.",
    },
    "it": {
        "home": "StrideBuddy, home",
        "language": "Lingua",
        "download": ("Scarica", "Scarica StrideBuddy su App Store"),
        "footer": "Navigazione a piè di pagina",
        "links": [
            ("/it/strumenti", "Strumenti"),
            ("/it/faq", "FAQ"),
            ("/it/support", "Supporto"),
            ("/it/terms", "Termini"),
            ("/it/privacy", "Privacy"),
            ("/it/health-data", "Informativa sui dati sanitari dei consumatori"),
        ],
        "copyright": "© 2026 StrideBuddy. L’allenamento di atletica, tutto in un unico posto.",
    },
    "es": {
        "home": "Inicio de StrideBuddy",
        "language": "Idioma",
        "download": ("Descargar", "Descarga StrideBuddy en el App Store"),
        "footer": "Navegación del pie",
        "links": [
            ("/es/tools", "Herramientas de atletismo"),
            ("/es/faq", "Preguntas frecuentes"),
            ("/es/support", "Ayuda"),
            ("/es/terms", "Condiciones"),
            ("/es/privacy", "Privacidad"),
            ("/es/health-data", "Política de privacidad de los datos de salud de los consumidores"),
        ],
        "copyright": "© 2026 StrideBuddy. Todo tu entrenamiento de atletismo en un solo lugar.",
    },
    "fr": {
        "home": "Accueil StrideBuddy",
        "language": "Langue",
        "download": ("Télécharger", "Télécharge StrideBuddy sur l&#x27;App Store"),
        "footer": "Navigation de pied de page",
        "links": [
            ("/fr/tools", "Outils d’athlétisme"),
            ("/fr/faq", "FAQ"),
            ("/fr/support", "Aide"),
            ("/fr/terms", "Conditions"),
            ("/fr/privacy", "Confidentialité"),
            ("/fr/health-data", "Politique de confidentialité des données de santé des consommateurs"),
        ],
        "copyright": "© 2026 StrideBuddy. Tout ton entraînement d’athlétisme au même endroit.",
    },
}

GLOBE = (
    '<svg aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" '
    'stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><circle '
    'cx="12" cy="12" r="9.5"/><path d="M2.5 12h19"/><path d="M12 2.5c2.6 2.6 3.9 5.8 3.9 9.5s-1.3 '
    '6.9-3.9 9.5c-2.6-2.6-3.9-5.8-3.9-9.5s1.3-6.9 3.9-9.5z"/></svg>'
)


def picture(lazy=False):
    loading = ' loading="lazy"' if lazy else ""
    return f'<img src="/assets/stridebuddy_lockup_dark.png" alt="StrideBuddy" width="1296" height="276"{loading}>'


def language_menu(language, versions):
    links = "\n".join(
        f'            <a href="{versions[code]}" hreflang="{code}" lang="{code}" data-campaign-carry'
        f'{" aria-current=" + chr(34) + "page" + chr(34) if code == language else ""}>{name}</a>'
        for code, name in LANGUAGES.items()
    )
    word = WORDS[language]["language"]
    return f"""
        <details class="lang-menu">
          <summary title="{word}"><span class="sr-only">{word}</span>{GLOBE}</summary>
          <div class="lang-list">
{links}
          </div>
        </details>"""


def header(language, versions=None, download=False, home=None):
    """`versions` maps each language to this page's address in it; without it there is no menu."""
    words = WORDS[language]
    actions = language_menu(language, versions) if versions else ""
    if download:
        label, spoken = words["download"]
        actions += f'\n        <a class="nav-download" href="{APP_STORE}" aria-label="{spoken}">{label}</a>'
    if actions:
        actions = f'\n      <div class="nav-actions">{actions}\n      </div>'
    script = '\n  <script src="/site.js" defer></script>' if versions else ""
    return f"""  <header class="site-header">
    <div class="site-wrap nav">
      <a class="brand" href="{home or HOMES[language]}" aria-label="{words['home']}">
        {picture()}
      </a>{actions}
    </div>
  </header>{script}"""


def footer(language, path=None, attributes="", home=None):
    words = WORDS[language]
    links = "\n".join(
        f'        <a href="{href}"{" aria-current=" + chr(34) + "page" + chr(34) if href == path else ""}>{label}</a>'
        for href, label in words["links"]
    )
    return f"""  <footer class="site-footer"{attributes}>
    <div class="site-wrap footer-grid">
      <a class="brand" href="{home or HOMES[language]}" aria-label="{words['home']}">
        {picture(lazy=True)}
      </a>
      <nav class="footer-links" aria-label="{words['footer']}">
{links}
      </nav>
      <p class="copyright">{words['copyright']}</p>
    </div>
  </footer>"""


def fill(name, page, part, text):
    pattern = re.compile(rf"<!-- layout:{part} -->.*?<!-- /layout:{part} -->", re.S)
    page, count = pattern.subn(lambda _: f"<!-- layout:{part} -->\n{text}\n<!-- /layout:{part} -->", page)
    if count != 1:
        raise SystemExit(f"{name}: expected one <!-- layout:{part} --> place, found {count}")
    return page


def render(name, page):
    language = re.search(r'<html lang="(\w+)"', page)[1]
    path = "/" + re.sub(r"(^|/)index$", "", name.removesuffix(".html"))
    if name == "invite.html":
        # One address for every language: its script shows the visitor's own block and footer.
        page = fill(name, page, "header", header("en"))
        return fill(name, page, "footer", "\n".join(
            footer(code, attributes=f' lang="{code}" data-invite-lang="{code}"' + ("" if code == "en" else " hidden"))
            for code in LANGUAGES))
    versions = {code: href.removeprefix("https://stridebuddy.app") or "/" for code, href in
                re.findall(r'<link rel="alternate" hreflang="(\w\w)" href="([^"]+)">', page)}
    if versions and set(versions) != set(LANGUAGES):
        raise SystemExit(f"{name}: hreflang links for {sorted(versions)}, expected {sorted(LANGUAGES)}")
    # On a homepage the logo goes to the top of the page.
    home = "#top" if path in HOMES.values() else None
    tools = WORDS[language]["links"][0][0]
    page = fill(name, page, "header", header(language, versions, path.startswith(tools), home))
    return fill(name, page, "footer", footer(language, path, home=home))


def worker_module():
    parts = {code: {"header": header(code), "footer": footer(code)} for code in LANGUAGES}
    return ("// Written by layout.py. Change the header and the footer there, then run it again.\n"
            f"export const LAYOUT = {json.dumps(parts, ensure_ascii=False, indent=2)};\n")


def main():
    check = "--check" in sys.argv[1:]
    names = subprocess.run(["git", "ls-files", "--cached", "--others", "--exclude-standard", "*.html"], cwd=ROOT,
                           capture_output=True, text=True, check=True).stdout.split()
    wanted = {name: render(name, (ROOT / name).read_text()) for name in names if (ROOT / name).exists()}
    wanted["worker/layout.js"] = worker_module()
    stale = [name for name, text in wanted.items()
             if not (ROOT / name).exists() or (ROOT / name).read_text() != text]
    if check:
        if stale:
            raise SystemExit("Out of date, run python3 layout.py:\n  " + "\n  ".join(stale))
        print(f"{len(wanted)} files are up to date.")
        return
    for name in stale:
        (ROOT / name).write_text(wanted[name])
    print(f"{len(stale)} of {len(wanted)} files updated.")


if __name__ == "__main__":
    main()
