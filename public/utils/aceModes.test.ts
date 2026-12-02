/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

// Loads brace, which defines the global `ace` the mode files register on.
import 'brace';
import './aceModes';

describe('aceModes', () => {
  it('registers the YAML mode on the global Ace instance', () => {
    const ace = (window as any).ace;
    const { Mode } = ace.acequire('ace/mode/yaml');

    expect(Mode).toBeDefined();
    expect(new Mode().$id).toBe('ace/mode/yaml');
  });
});
