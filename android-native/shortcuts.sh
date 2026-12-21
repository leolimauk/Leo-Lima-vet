#!/bin/bash
# Atalhos ao segurar o ícone do app (Android): Calcular dose, Plantão, Pergunte à IA, Pacientes
set -e
R=android/app/src/main/res
M=android/app/src/main/AndroidManifest.xml
PKG=br.com.leomedvet.app
mkdir -p $R/xml $R/values
cat > $R/values/shortcut_strings.xml <<'X'
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="sc_dose">Calcular dose</string>
    <string name="sc_plantao">Plantão</string>
    <string name="sc_ia">Pergunte à IA</string>
    <string name="sc_pac">Pacientes</string>
</resources>
X
sc() { echo "    <shortcut android:shortcutId=\"$1\" android:enabled=\"true\" android:icon=\"@mipmap/ic_launcher\" android:shortcutShortLabel=\"@string/$2\">
        <intent android:action=\"android.intent.action.VIEW\" android:targetPackage=\"$PKG\" android:targetClass=\"$PKG.MainActivity\" android:data=\"clinicavetpro://$3\" />
    </shortcut>"; }
{ echo '<?xml version="1.0" encoding="utf-8"?>'; echo '<shortcuts xmlns:android="http://schemas.android.com/apk/res/android">'
  sc dose sc_dose calc/dose; sc plantao sc_plantao plantao; sc ia sc_ia ia; sc pac sc_pac pacientes; echo '</shortcuts>'; } > $R/xml/shortcuts.xml
grep -q 'android.app.shortcuts' $M || sed -i '0,/<\/intent-filter>/s##</intent-filter>\n            <intent-filter>\n                <action android:name="android.intent.action.VIEW" />\n                <category android:name="android.intent.category.DEFAULT" />\n                <category android:name="android.intent.category.BROWSABLE" />\n                <data android:scheme="clinicavetpro" />\n            </intent-filter>\n            <meta-data android:name="android.app.shortcuts" android:resource="@xml/shortcuts" />#' $M
grep -n 'clinicavetpro\|shortcuts' $M
