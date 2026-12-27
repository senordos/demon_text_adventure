# Demon release and project status

Updated 27 December 2026. The owner has checked the published game and is happy with it. Do not change the game or publish to Azure unless explicitly requested in a later conversation.

## Approved live release

- Site: https://ashy-pebble-03b4f4103.3.azurestaticapps.net/
- Repository: https://github.com/senordos/demon_text_adventure
- Release branch: `release/demon-2026-12-24`.
- Deployed game commit: `f8967bb3902ec68955d1e4707e1e6d1d87fa93c8`. This is a standalone root commit containing the Demon runtime, content and required assets, not the experimental workspace.
- The approved finale uses `games/demon/assets/scenes/freda-herbie-tea-3.png`.
- The live runtime, content, map, manifest and finale asset were verified against that commit after deployment on 27 December 2026.
- The release was built from the local Azure-style archive created 24 December at 17:54, plus the revised finale image. The archive is a strong candidate for the earlier working deployment; its timestamp does not prove which exact deployment was live at 18:20.

## Deployment safety

Azure Static Web App `demon-text-adventure-senordos`, resource group `rg-demon-text-adventure`, has been disconnected from source control. The previous Azure deployment token was reset to invalidate the old GitHub workflow secret. Do not reconnect or deploy without explicit instruction. Do not store deployment tokens in Git.

The legacy GitHub workflow on `main` was previously configured to deploy on pushes and pull requests. Treat it as obsolete and do not reactivate it. A direct Azure deployment is still technically possible with valid credentials, but is not authorized by these notes.

## Working material

The original working tree contains uncommitted changes to `games/demon`, other project files and `Demon_1.1`. These are not the approved release. `Demon_1.1` was an experiment and will not be continued as a game. Preserve the material as an archive; do not treat it as the live source. The local release test copy is `release-2026-12-24-6HVIlw`; the separate local release repository is `demon-release-branch-EA4rC2/repository`.

The workspace archive branch is `archive/workspace-2026-12-27`. It preserves the working project and experiments separately from the approved release. Machine-specific files such as `.env`, `.DS_Store` and virtual environments are not included.
