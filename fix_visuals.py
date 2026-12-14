import io

def fix_style_css():
    with io.open('style.css', 'r', encoding='utf-8') as f:
        content = f.read()

    # 1. Fix #cutscene-overlay base style
    old_base = """#cutscene-overlay {
    position: absolute;
    top: 0; left: 0; width: 100%; height: 100%;
    background: black;
    z-index: 100;
    display: flex;
    justify-content: center;
    align-items: center;
    opacity: 0;
    pointer-events: none;
    transition: opacity 0.5s;
  }"""
    new_base = """#cutscene-overlay {
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  z-index: 10000;
  display: none;
  justify-content: center;
  align-items: center;
  opacity: 0;
  pointer-events: none;
  transition: opacity 0.8s ease-in-out;
  overflow: hidden;
}

#cutscene-overlay.active {
  opacity: 1;
  pointer-events: all;
  display: flex !important;
}

#cutscene-overlay::before {
  content: "";
  position: absolute;
  top: 0; left: 0; width: 100%; height: 100%;
  background: #000;
  z-index: -1;
  transition: all 1s;
}"""
    content = content.replace(old_base, new_base)
    
    # 2. Fix #cutscene-overlay.active redundant block
    old_active = """#cutscene-overlay.active {
    opacity: 1;
    pointer-events: all;
  }"""
    content = content.replace(old_active, "")

    # 3. Update all masterpiece backgrounds to use specificity and ::before
    # These were previously .bg-xxx { ... }
    unique_aura_names = [
        "golem", "spirit", "specter", "wraith", "ghost", "chronos", "aether", "aion", "chaos", "order",
        "gaia", "ouranos", "erebus", "nyx", "hemera", "valor", "serenity", "malice", "grace", "fury",
        "solitude", "wisdom", "justice", "mercy", "liberty", "oblivion", "eternity", "infinity",
        "singularity", "anomaly", "entropy", "paradox", "dimension", "universe", "multiverse",
        "oracle", "sovereign", "catalyst", "absolute", "prime", "origins", "omega", "alpha", "zenith", "heavenly"
    ]
    
    for name in unique_aura_names:
        old_class = f".bg-{name} {{ "
        new_class = f"#cutscene-overlay.bg-{name}::before {{ "
        content = content.replace(old_class, new_class)
        # Also handle ::after and other variants
        content = content.replace(f".bg-{name}::after", f"#cutscene-overlay.bg-{name}::after")
        content = content.replace(f".bg-{name}::before", f"#cutscene-overlay.bg-{name}::before")

    with io.open('style.css', 'w', encoding='utf-8') as f:
        f.write(content)
    print("style.css fixed successfully!")

def fix_main_js():
    with io.open('main.js', 'r', encoding='utf-8') as f:
        content = f.read()

    # Refactor playCutscene start
    old_play_start = """  overlay.style.display = 'flex';
  overlay.style.opacity = '1';
  overlay.className = '';"""
    
    new_play_start = """  overlay.style.display = 'flex';
  overlay.className = 'active'; // Reset and set visibility"""
    
    content = content.replace(old_play_start, new_play_start)

    with io.open('main.js', 'w', encoding='utf-8') as f:
        f.write(content)
    print("main.js fixed successfully!")

if __name__ == "__main__":
    fix_style_css()
    fix_main_js()
