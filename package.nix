# SPDX-License-Identifier: AGPL-3.0-or-later
# Angel Love. Copyright (C) 2026 Carol and Josh (jhdrummer3).
{ lib, stdenv, gjs, gtk3, gobject-introspection, wrapGAppsHook3, gst_all_1, at-spi2-core
, gsettings-desktop-schemas, python3, espeak-ng, procps, nodejs }:

stdenv.mkDerivation {
  pname = "angel-love";
  version = "1.4.0";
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
    d=$out/share/angel-love
    mkdir -p $d/www $d/linux $out/bin
    cp -r www/lines.js www/world.js www/family.js www/gamedata.js www/games.js www/cards.js www/saves.js www/voices www/sfx $d/www/
    cp linux/main.js linux/speak_helper.py linux/app_voices.py $d/linux/
    cat > $out/bin/angel-love <<SH
    #!${stdenv.shell}
    exec ${gjs}/bin/gjs $d/linux/main.js "\$@"
    SH
    chmod +x $out/bin/angel-love
    install -Dm644 data/org.sona.AngelLove.desktop $out/share/applications/org.sona.AngelLove.desktop
    install -Dm644 data/org.sona.AngelLove.svg $out/share/icons/hicolor/scalable/apps/org.sona.AngelLove.svg
    runHook postInstall
  '';
  preFixup = ''
    gappsWrapperArgs+=(--prefix PATH : ${lib.makeBinPath [ python3 espeak-ng procps ]})
  '';
  meta = {
    description = "Angel Love: adopt and raise a child as a single mom or dad, for blind and sighted players";
    license = lib.licenses.agpl3Plus;
    mainProgram = "angel-love";
    platforms = lib.platforms.linux;
  };
}
