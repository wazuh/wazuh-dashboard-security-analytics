/*
 * Copyright Wazuh Inc.
 * SPDX-License-Identifier: AGPL-3.0-or-later
 */

import React from 'react';
import { render } from '@testing-library/react';
import { UnsearchableFieldsCallOut } from './UnsearchableFieldsCallOut';

describe('<UnsearchableFieldsCallOut />', () => {
  it.each([
    [[], undefined],
    [
      ['event.original'],
      "event.original isn't indexed, so it never matches. Decode its value into another field.",
    ],
    [
      ['event.original', 'a.b'],
      "event.original, a.b aren't indexed, so they never match. Decode their values into other fields.",
    ],
  ])('names the fields %j', (fields, text) => {
    const { container } = render(<UnsearchableFieldsCallOut fields={fields} />);
    expect(container.querySelector('.euiCallOutHeader__title')?.textContent).toBe(text);
  });
});
