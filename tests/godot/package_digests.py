"""Write the published package and installed-tree fingerprint."""

from hashlib import sha256
from pathlib import Path
from zipfile import ZipFile

root = Path(__file__).resolve().parents[2]
archive = root / 'dist/@aviorstudio_gd-playwright.zip'
files = sorted(name for name in (root / 'package.files').read_text().splitlines() if name)
installed = sha256()
with ZipFile(archive) as package:
    for name in files:
        installed.update(name.encode() + b'\0')
        installed.update(sha256(package.read(name)).digest())
(root / 'dist/gd-package-digests.txt').write_text(
    f'GD_PACKAGE_SHA256={sha256(archive.read_bytes()).hexdigest()}\n'
    f'GD_INSTALLED_TREE_SHA256={installed.hexdigest()}\n'
)
