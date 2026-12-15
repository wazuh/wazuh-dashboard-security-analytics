/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { LosslessNumber, stringify as LosslessStringify } from 'lossless-json';
import { mapYamlToLosslessObject, stringifyLosslessYaml } from './helpers';

describe('stringifyLosslessYaml', () => {
  it.each(['30', '5.0', '-1', '1e3', '1.50', '12345678901234567890'])(
    'writes the number %s as a plain YAML number with its literal',
    (literal) => {
      expect(stringifyLosslessYaml({ value: new LosslessNumber(literal) })).toBe(
        `value: ${literal}\n`
      );
    }
  );

  it('writes nested numbers and leaves the other scalars as they were', () => {
    const yaml = stringifyLosslessYaml({
      normalize: [{ map: [{ 'source.port': new LosslessNumber('30') }] }],
      port: '30',
      enabled: true,
      parent: null,
    });

    expect(yaml).toBe(
      [
        'normalize:',
        '  - map:',
        '      - source.port: 30',
        'port: "30"',
        'enabled: true',
        'parent: null',
        '',
      ].join('\n')
    );
    expect(yaml).not.toContain('isLosslessNumber');
  });

  it('does not wrap long lines', () => {
    const long = 'x'.repeat(200);
    expect(stringifyLosslessYaml({ long })).toBe(`long: ${long}\n`);
  });

  it('round trips through the lossless parser to the same JSON', () => {
    const json =
      '{"name":"decoder/x/0","normalize":[{"map":[{"a":30},{"b":5.0},{"c":-1},{"d":1e3}]}]}';
    const document = mapYamlToLosslessObject<object>(json);

    const reparsed = mapYamlToLosslessObject<object>(stringifyLosslessYaml(document));

    expect(LosslessStringify(reparsed)).toBe(json);
  });
});
