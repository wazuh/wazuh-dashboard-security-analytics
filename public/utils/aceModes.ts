/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Wazuh: register the Ace modes the plugin's `EuiCodeEditor`s use. The editor
// (react-ace over brace) only knows the modes that are imported; for any other
// mode Ace fetches `mode-<name>.js` relative to the page (`/app/mode-yaml.js`),
// the dashboard answers with HTML, and the editor falls back to plain text.
// The mode files register on the global `ace` that OUI's brace defines, so a
// side-effect import is enough.
import 'brace/mode/yaml';
