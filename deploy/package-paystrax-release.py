from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import re, hashlib
base=Path('work/paystrax-release')
destination=Path('outputs/Paystrax-VPS-release.zip')
front_files=['package.json','package-lock.json','next-env.d.ts','next.config.ts','tsconfig.json','eslint.config.mjs','vitest.config.ts','playwright.config.ts','style-dictionary.config.mjs','.gitignore','.stylelintrc.json','.prettierrc']
backend_files=['package.json','package-lock.json','next-env.d.ts','next.config.ts','tsconfig.json','postcss.config.mjs','.env.example']
entries=[(base/'DEPLOY.md','DEPLOY.md')]
def add_files(root, group, files, dirs):
    for name in files:
        f=root/name
        if f.is_file():
            entries.append((f,f'{group}/{name}'))
    for name in dirs:
        for f in sorted((root/name).rglob('*')):
            if f.is_file():
                entries.append((f,f'{group}/{f.relative_to(root).as_posix()}'))
add_files(base/'frontend','frontend-source',front_files,['src','public','scripts','tests','tokens'])
add_files(base/'backend','backend-source',backend_files,['src','public'])
for p in sorted((base/'frontend/out').rglob('*')):
    if p.is_file():
        entries.append((p,'frontend-out/'+p.relative_to(base/'frontend/out').as_posix()))
sensitive=re.compile(rb'-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|ghp_[A-Za-z0-9_]{30,}|github_pat_[A-Za-z0-9_]{30,}|sk_live_[A-Za-z0-9]{18,}|AKIA[A-Z0-9]{16}|sk-proj-[A-Za-z0-9_-]{25,}')
for path,arc in entries:
    assert '/node_modules/' not in arc and not arc.endswith(('.sqlite','.sqlite-wal','.sqlite-shm','.env','.env.local','.pem','.key','.pfx'))
    if path.suffix in ('.ts','.tsx','.mjs','.js','.json','.md') or path.name=='.env.example':
        assert not sensitive.search(path.read_bytes()), arc
with ZipFile(destination,'w',compression=ZIP_DEFLATED,compresslevel=6) as z:
    for path,arc in entries: z.write(path, arc)
with ZipFile(destination) as z:
    assert z.testzip() is None
    assert 'frontend-out/index.html' in z.namelist() and 'frontend-out/app/login/index.html' in z.namelist()
    assert 'frontend-out/app/index.html' not in z.namelist()
    assert not any(n.startswith('frontend-out/preview/') for n in z.namelist())
    print(len(z.namelist()),'files')
print(destination.stat().st_size,'bytes',hashlib.sha256(destination.read_bytes()).hexdigest())
