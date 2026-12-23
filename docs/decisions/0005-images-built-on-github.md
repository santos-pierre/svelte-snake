# Images are built on GitHub, not on the server

Tenkai can build from Git on its own server. Ours has 3.7 GB of RAM, no swap, and runs other projects,
so a build could take memory from them. GitHub Actions builds the images and pushes them to GHCR, and
Tenkai only downloads and starts them.
