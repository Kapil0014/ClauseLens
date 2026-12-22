from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
name='ClauseLens' if Path('worker.cjs').exists() else 'SignalDesk'
with ZipFile('dist/'+name+'.zip','w',ZIP_DEFLATED) as out:
    for p in [*Path('.').glob('*'),*Path('dist').glob('*'),Path('.github/workflows/check.yml')]:
        if p.is_file() and (p.suffix in {'.py','.txt','.html','.js','.cjs','.json','.md','.yml'} or p.name in {'.gitignore','.dockerignore','Dockerfile'}):
            out.write(p, name+'/'+str(p))
