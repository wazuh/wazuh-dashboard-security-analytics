/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import { getDetectionFields } from './detection';

describe('getDetectionFields', () => {
  it('returns the fields of every selection once, without modifiers', () => {
    const detection = `
condition: map or list
timeframe: 5m
map:
  event.original|contains: payment failed
  event.category: network
list:
  - event.original|re: a.*
  - host.name|contains|all: [a, b]
keywords:
  - payment failed
`;

    expect(getDetectionFields(detection)).toEqual([
      'event.original',
      'event.category',
      'host.name',
    ]);
  });

  it.each([
    ['empty', ''],
    ['invalid YAML', 'selection: ['],
    ['not a map', 'payment failed'],
    ['an empty selection', 'selection:'],
  ])('returns no fields when the detection is %s', (_case, detection) => {
    expect(getDetectionFields(detection)).toEqual([]);
  });
});
