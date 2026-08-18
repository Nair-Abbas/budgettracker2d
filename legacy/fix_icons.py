import re

# Opening with utf-16 to respect the file's true nature (яю)
with open('static/script.js', 'r', encoding='utf-16') as f:
    js = f.read()

# Fixed regex: Added the essential closing quote at the end of the pattern
js = re.sub(r"icon\.textContent = state\.theme === 'light' \? '[^']+' : '[^']+'", 
             "icon.textContent = state.theme === 'light' ? 'dark_mode' : 'light_mode'", js)

replacements = [
    (r"icon: '[^']*rest[^']*'", "icon: 'restaurant'"),
    (r"icon: '[^']*car[^']*'", "icon: 'directions_car'"),
    (r"icon: '[^']*shop[^']*'", "icon: 'shopping_bag'"),
    (r"icon: '[^']*receipt[^']*'", "icon: 'receipt'"),
    (r"icon: '[^']*movie[^']*'", "icon: 'movie'"),
    (r"icon: '[^']*hosp[^']*'", "icon: 'local_hospital'"),
    (r"icon: '[^']*school[^']*'", "icon: 'school'"),
    (r"icon: '[^']*sav[^']*'", "icon: 'savings'"),
    (r"icon: '[^']*more[^']*'", "icon: 'more_horiz'"),
]

for pattern, replacement in replacements:
    js = re.sub(pattern, replacement, js)

with open('static/script.js', 'w', encoding='utf-16') as f:
    f.write(js)

print('Fixed!')