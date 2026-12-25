{
  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-25.11";

  outputs =
    { nixpkgs, ... }:
    let
      pkgs = nixpkgs.legacyPackages.aarch64-darwin;

      anthropic-cli = pkgs.stdenvNoCC.mkDerivation rec {
        pname = "anthropic-cli";
        version = "2.24.0";
        src = pkgs.fetchzip {
          url = "https://github.com/anthropics/anthropic-cli/releases/download/v${version}/ant_${version}_macos_arm64.zip";
          hash = "sha256-0ZStH/lH/mGwDRS5btfz+sKMIv3DXV0MQTewmkn3wfs=";
          stripRoot = false;
        };
        nativeBuildInputs = [ pkgs.installShellFiles ];
        installPhase = ''
          install -Dm755 ant $out/bin/ant
          installManPage man/man1/ant.1.gz
          installShellCompletion completions/ant.{bash,fish,zsh}
        '';
      };
    in
    {
      devShells.aarch64-darwin.default = pkgs.mkShellNoCC {
        packages = [
          pkgs.nodejs_24
          anthropic-cli
        ];
      };
    };
}
