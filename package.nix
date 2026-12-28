# SPDX-License-Identifier: AGPL-3.0-or-later
# Single Parenting. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps, nodejs }:

stdenv.mkDerivation {
  pname = "single-parenting";
  version = "1.1.0";
  src = lib.fileset.toSource { root = ./.; fileset = lib.fileset.unions [ ./www ./linux ./data ./tests ]; };
  nativeBuildInputs = [ wrapGAppsHook3 gobject-introspection nodejs ];
  buildInputs = [ gjs gtk3 at-spi2-core gsettings-desktop-schemas gst_all_1.gstreamer gst_all_1.gst-plugins-base gst_all_1.gst-plugins-good ];
  dontBuild = true;
  doCheck = true;
  checkPhase = ''
    runHook preCheck
    node tests/test_family.js 6
    runHook postCheck
  '';
  installPhase = ''
    runHook preInstall
    d=$out/share/single-parenting
    mkdir -p $d/www $d/linux $out/bin
    cp -r www/lines.js www/world.js www/family.js www/gamedata.js www/games.js www/saves.js www/voices www/sfx $d/www/
    cp linux/main.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/single-parenting <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/single-parenting
    install -Dm644 data/org.sona.SingleParenting.desktop $out/share/applications/org.sona.SingleParenting.desktop
    install -Dm644 data/org.sona.SingleParenting.svg $out/share/icons/hicolor/scalable/apps/org.sona.SingleParenting.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps ]})
  '';
  meta = {
    description = "Single Parenting: adopt and raise a child as a single mom or dad, for blind and sighted players";
    license = lib.licenses.agpl3Plus;
    mainProgram = "single-parenting";
    platforms = lib.platforms.linux;
  };
}
