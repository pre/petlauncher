// Activates a running application or launches it through GNOME Shell (ADR
// 0011). Exported on the session bus under org.gnome.Shell so petlauncher
// focuses existing windows (instead of opening a second window or triggering
// a focus-stealing-prevention notification) and falls back cleanly when the
// extension is absent or does not know the desktop entry.
import Gio from 'gi://Gio';
import Shell from 'gi://Shell';

import * as Main from 'resource:///org/gnome/shell/ui/main.js';

import {
    EXTENSION_INTERFACE,
    EXTENSION_PATH,
    activateApp,
} from './launcher.js';

const INTERFACE_XML = `
<node>
  <interface name="${EXTENSION_INTERFACE}">
    <method name="ActivateApp">
      <arg type="s" direction="in" name="desktop_id"/>
      <arg type="b" direction="out" name="activated"/>
    </method>
  </interface>
</node>`;

export class AppActivator {
    constructor() {
        this._exported = Gio.DBusExportedObject.wrapJSObject(INTERFACE_XML, this);
        this._exported.export(Gio.DBus.session, EXTENSION_PATH);
    }

    ActivateApp(desktopId) {
        if (!desktopId)
            return false;
        const app = Shell.AppSystem.get_default().lookup_app(desktopId);
        return activateApp(
            app,
            window => Main.activateWindow(window),
            target => target.launch(0, -1, Shell.AppLaunchGpu.APP_PREF),
        );
    }

    destroy() {
        this._exported.unexport();
        this._exported = null;
    }
}
